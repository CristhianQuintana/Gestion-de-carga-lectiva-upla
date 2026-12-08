import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { FiltroExcepciones } from '../src/shared/filters/filtro-excepciones';

const CLAVE = process.env.SEED_PASSWORD ?? 'Cambiar.Esta.Clave.2026';

function csrfDe(respuesta: request.Response): string {
  const cookies = respuesta.headers['set-cookie'];
  const lista = Array.isArray(cookies) ? cookies : cookies ? [cookies] : [];
  const cruda = lista.find((cookie) => cookie.startsWith('upla_csrf='));
  if (!cruda) {
    throw new Error('No se emitió la cookie CSRF.');
  }
  return decodeURIComponent(cruda.split(';')[0].slice('upla_csrf='.length));
}

describe('Sprint 3 — asignación y cobertura', () => {
  let app: INestApplication;
  let http: App;

  beforeAll(async () => {
    const modulo = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = modulo.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.use(cookieParser());
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: { enableImplicitConversion: true },
      }),
    );
    app.useGlobalFilters(new FiltroExcepciones());
    await app.init();
    http = app.getHttpServer();
  });

  afterAll(async () => {
    await app.close();
  });

  async function entrar(correo: string) {
    const agente = request.agent(http);
    const respuesta = await agente.post('/api/v1/autenticacion/login').send({ correo, contrasena: CLAVE });
    return { agente, csrf: respuesta.status === 200 ? csrfDe(respuesta) : '' };
  }

  async function contexto() {
    const operador = await entrar('luis.huaman@fmh.upla.edu.pe');
    const periodos = await operador.agente.get('/api/v1/periodos?pageSize=20');
    const periodo = periodos.body.data.find((fila: { codigo: string }) => fila.codigo === '2026-II');
    const cobertura = await operador.agente.get(`/api/v1/asignaciones/cobertura?idPeriodo=${periodo.idPeriodo}`);
    const docentes = await operador.agente.get('/api/v1/docentes?pageSize=100');
    return { operador, periodo, cobertura: cobertura.body, docentes: docentes.body.data };
  }

  it('calcula las horas en el servidor y no deja fijarlas desde la petición', async () => {
    const { operador, cobertura, docentes } = await contexto();
    const libre = cobertura.data.find(
      (fila: { horasCubiertas: number; demandaDocumentada: boolean; seccionCompleta: boolean; tipo: string }) =>
        fila.horasCubiertas === 0 && fila.demandaDocumentada && fila.seccionCompleta && fila.tipo === 'TEORIA',
    );
    const docente = docentes.find((fila: { apellidos: string }) => fila.apellidos === 'Torres');
    const cuerpo = {
      idSeccion: libre.idSeccion,
      idComponente: libre.idComponente,
      idDocente: docente.idDocente,
      bloques: [{ diaSemana: 1, horaInicio: '08:00', horaFin: '12:00' }],
    };
    const alterada = await operador.agente
      .post('/api/v1/asignaciones')
      .set('X-CSRF-Token', operador.csrf)
      .send({ ...cuerpo, horasAsignadas: 99 });
    expect(alterada.status).toBe(400);
    const creada = await operador.agente
      .post('/api/v1/asignaciones')
      .set('X-CSRF-Token', operador.csrf)
      .send(cuerpo);
    expect(creada.status).toBe(201);
    expect(creada.body.horasAsignadas).toBe(libre.horasRequeridas);
    const repetida = await operador.agente
      .post('/api/v1/asignaciones')
      .set('X-CSRF-Token', operador.csrf)
      .send(cuerpo);
    expect(repetida.status).toBe(400);
    expect(repetida.body.message).toMatch(/cubiertas|cruza/);
  });

  it('bloquea solapamiento, falta de disponibilidad y una excepción no autorizada', async () => {
    const { operador, cobertura, docentes } = await contexto();
    const elena = docentes.find((fila: { apellidos: string }) => fila.apellidos === 'Rojas');
    const sinFranjas = docentes.find((fila: { apellidos: string }) => fila.apellidos === 'Castañeda');
    const libre = cobertura.data.find(
      (fila: { horasCubiertas: number; demandaDocumentada: boolean; seccionCompleta: boolean; codigoAsignatura: string }) =>
        fila.horasCubiertas === 0 && fila.demandaDocumentada && fila.seccionCompleta && !fila.codigoAsignatura.startsWith('MED-3'),
    );
    const cruce = await operador.agente
      .post('/api/v1/asignaciones')
      .set('X-CSRF-Token', operador.csrf)
      .send({
        idSeccion: libre.idSeccion,
        idComponente: libre.idComponente,
        idDocente: elena.idDocente,
        bloques: [{ diaSemana: 3, horaInicio: '09:00', horaFin: '11:00' }],
      });
    expect(cruce.status).toBe(400);
    expect(cruce.body.message).toContain('cruza');
    const otro = cobertura.data.find(
      (fila: { idComponente: string; horasCubiertas: number; demandaDocumentada: boolean; seccionCompleta: boolean }) =>
        fila.idComponente !== libre.idComponente && fila.horasCubiertas === 0 && fila.demandaDocumentada && fila.seccionCompleta,
    );
    const noDocumentada = await operador.agente
      .post('/api/v1/asignaciones')
      .set('X-CSRF-Token', operador.csrf)
      .send({
        idSeccion: otro.idSeccion,
        idComponente: otro.idComponente,
        idDocente: sinFranjas.idDocente,
        bloques: [{ diaSemana: 1, horaInicio: '08:00', horaFin: '10:00' }],
      });
    expect(noDocumentada.status).toBe(400);
    expect(noDocumentada.body.message).toContain('no tiene disponibilidad documentada');
    const excepcion = await operador.agente
      .post('/api/v1/asignaciones')
      .set('X-CSRF-Token', operador.csrf)
      .send({
        idSeccion: otro.idSeccion,
        idComponente: otro.idComponente,
        idDocente: sinFranjas.idDocente,
        bloques: [{ diaSemana: 1, horaInicio: '08:00', horaFin: '10:00' }],
        excepciones: [{ tipo: 'DISPONIBILIDAD', motivo: 'Encargo de dirección de escuela por el periodo.' }],
      });
    expect(excepcion.status).toBe(403);

    const auditor = await entrar('pedro.salinas@fmh.upla.edu.pe');
    const denegada = await auditor.agente
      .post('/api/v1/asignaciones')
      .set('X-CSRF-Token', auditor.csrf)
      .send({
        idSeccion: otro.idSeccion,
        idComponente: otro.idComponente,
        idDocente: elena.idDocente,
        bloques: [{ diaSemana: 5, horaInicio: '08:00', horaFin: '10:00' }],
      });
    expect(denegada.status).toBe(403);
  });

  it('no incrementa la cobertura cuando las horas del componente ya están cubiertas', async () => {
    const { operador, periodo, cobertura, docentes } = await contexto();
    const cubierto = cobertura.data.find((fila: { horasCubiertas: number; horasRequeridas: number }) => fila.horasCubiertas > 0 && fila.horasCubiertas === fila.horasRequeridas);
    const antes = cubierto.horasCubiertas;
    const docente = docentes.find((fila: { apellidos: string }) => fila.apellidos === 'Mamani');
    const segundo = await operador.agente
      .post('/api/v1/asignaciones')
      .set('X-CSRF-Token', operador.csrf)
      .send({
        idSeccion: cubierto.idSeccion,
        idComponente: cubierto.idComponente,
        idDocente: docente.idDocente,
        bloques: [{ diaSemana: 1, horaInicio: '07:00', horaFin: '09:00' }],
      });
    expect(segundo.status).toBe(400);
    const despues = await operador.agente.get(`/api/v1/asignaciones/cobertura?idPeriodo=${periodo.idPeriodo}`);
    const fila = despues.body.data.find((item: { idComponente: string }) => item.idComponente === cubierto.idComponente);
    expect(fila.horasCubiertas).toBe(antes);

    const docenteSesion = await entrar('elena.rojas@fmh.upla.edu.pe');
    const propias = await docenteSesion.agente.get(`/api/v1/asignaciones?pageSize=100&idPeriodo=${periodo.idPeriodo}`);
    expect(propias.status).toBe(200);
    expect(propias.body.data.length).toBeGreaterThan(0);
    expect(propias.body.data.every((item: { codigoDocente: string }) => item.codigoDocente === 'DOC-2401')).toBe(true);

    const lista = await operador.agente.get(`/api/v1/asignaciones?pageSize=100&idPeriodo=${periodo.idPeriodo}`);
    const activa = lista.body.data.find((item: { codigoDocente: string }) => item.codigoDocente !== 'DOC-2401');
    const baja = await operador.agente
      .patch(`/api/v1/asignaciones/${activa.idAsignacion}`)
      .set('X-CSRF-Token', operador.csrf)
      .send({ estado: 'INACTIVA' });
    expect(baja.status).toBe(200);
    const vigentes = await operador.agente.get(`/api/v1/asignaciones?pageSize=100&idPeriodo=${periodo.idPeriodo}`);
    expect(vigentes.body.data.some((item: { idAsignacion: string }) => item.idAsignacion === activa.idAsignacion)).toBe(false);
    const conserva = await operador.agente
      .patch(`/api/v1/asignaciones/${activa.idAsignacion}`)
      .set('X-CSRF-Token', operador.csrf)
      .send({ estado: 'INACTIVA' });
    expect(conserva.status).toBe(200);
    expect(conserva.body.estado).toBe('INACTIVA');
  });

  it('permite una excepción autorizada y rechaza la confirmación simultánea duplicada', async () => {
    const base = await contexto();
    const libre = base.cobertura.data.find(
      (fila: { horasCubiertas: number; demandaDocumentada: boolean; seccionCompleta: boolean; tipo: string }) =>
        fila.horasCubiertas === 0 && fila.demandaDocumentada && fila.seccionCompleta && fila.tipo === 'PRACTICA',
    );
    const elena = base.docentes.find((fila: { apellidos: string }) => fila.apellidos === 'Rojas');
    const aprobador = await entrar('jorge.palomino@fmh.upla.edu.pe');
    const exceptuada = await aprobador.agente
      .post('/api/v1/asignaciones')
      .set('X-CSRF-Token', aprobador.csrf)
      .send({
        idSeccion: libre.idSeccion,
        idComponente: libre.idComponente,
        idDocente: elena.idDocente,
        bloques: [{ diaSemana: 3, horaInicio: '08:30', horaFin: '10:00' }],
        excepciones: [{ tipo: 'SOLAPAMIENTO', motivo: 'La dirección de escuela autoriza el cruce de este miércoles.' }],
      });
    expect(exceptuada.status).toBe(201);
    expect(exceptuada.body.horasAsignadas).toBe(libre.horasRequeridas);

    const operador = await entrar('luis.huaman@fmh.upla.edu.pe');
    const otro = base.cobertura.data.find(
      (fila: { idComponente: string; horasCubiertas: number; demandaDocumentada: boolean; seccionCompleta: boolean; tipo: string }) =>
        fila.idComponente !== libre.idComponente && fila.horasCubiertas === 0 && fila.demandaDocumentada && fila.seccionCompleta && fila.tipo === 'TEORIA',
    );
    const docente = base.docentes.find((fila: { apellidos: string }) => fila.apellidos === 'Salinas');
    const cuerpo = {
      idSeccion: otro.idSeccion,
      idComponente: otro.idComponente,
      idDocente: docente.idDocente,
      bloques: [{ diaSemana: 1, horaInicio: '14:00', horaFin: '18:00' }],
    };
    const [primera, segunda] = await Promise.all([
      operador.agente.post('/api/v1/asignaciones').set('X-CSRF-Token', operador.csrf).send(cuerpo),
      operador.agente.post('/api/v1/asignaciones').set('X-CSRF-Token', operador.csrf).send(cuerpo),
    ]);
    const estados = [primera.status, segunda.status].sort((a, b) => a - b);
    expect(estados[0]).toBe(201);
    expect([400, 409]).toContain(estados[1]);
  });
});
