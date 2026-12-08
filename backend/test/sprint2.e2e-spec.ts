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

describe('Sprint 2 — demanda, disponibilidad y reglas', () => {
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
    return { agente, csrf: respuesta.status === 200 ? csrfDe(respuesta) : '', respuesta };
  }

  it('distingue secciones completas, incompletas, no sustentadas y sin demanda', async () => {
    const sesion = await entrar('luis.huaman@fmh.upla.edu.pe');
    const periodos = await sesion.agente.get('/api/v1/periodos?pageSize=20');
    const periodo = periodos.body.data.find((fila: { codigo: string }) => fila.codigo === '2026-II');
    const situacion = await sesion.agente.get(`/api/v1/demandas/situacion?idPeriodo=${periodo.idPeriodo}`);
    expect(situacion.status).toBe(200);
    expect(situacion.body.resumen.completas).toBeGreaterThan(0);
    expect(situacion.body.resumen.incompletas).toBeGreaterThan(0);
    expect(situacion.body.resumen.noSustentadas).toBeGreaterThan(0);
    expect(situacion.body.resumen.sinDemanda).toBeGreaterThan(0);
  });

  it('niega la escritura al auditor y deja no sustentada una demanda sin fuente', async () => {
    const operador = await entrar('luis.huaman@fmh.upla.edu.pe');
    const periodos = await operador.agente.get('/api/v1/periodos?pageSize=20');
    const periodo = periodos.body.data.find((fila: { codigo: string }) => fila.codigo === '2026-II');
    const situacion = await operador.agente.get(`/api/v1/demandas/situacion?idPeriodo=${periodo.idPeriodo}`);
    const seccion = situacion.body.data[0];
    const auditor = await entrar('pedro.salinas@fmh.upla.edu.pe');
    const denegada = await auditor.agente
      .post('/api/v1/demandas')
      .set('X-CSRF-Token', auditor.csrf)
      .send({ idSeccion: seccion.idSeccion, fechaRegistro: '2026-07-20', cantidadEstimada: 20 });
    expect(denegada.status).toBe(403);

    const creada = await operador.agente
      .post('/api/v1/demandas')
      .set('X-CSRF-Token', operador.csrf)
      .send({ idSeccion: seccion.idSeccion, fechaRegistro: '2026-07-20', cantidadEstimada: 20 });
    expect(creada.status).toBe(201);
    expect(creada.body.estado).toBe('NO_SUSTENTADA');
  });

  it('no deja consultar a un docente la disponibilidad de otro y no la da por existente', async () => {
    const operador = await entrar('luis.huaman@fmh.upla.edu.pe');
    const docentes = await operador.agente.get('/api/v1/docentes?pageSize=100');
    const elena = docentes.body.data.find((fila: { apellidos: string }) => fila.apellidos === 'Rojas');
    const otro = docentes.body.data.find((fila: { apellidos: string }) => fila.apellidos === 'Castañeda');
    const periodos = await operador.agente.get('/api/v1/periodos?pageSize=20');
    const periodo = periodos.body.data.find((fila: { codigo: string }) => fila.codigo === '2026-II');
    const docente = await entrar('elena.rojas@fmh.upla.edu.pe');
    const ajena = await docente.agente.get(
      `/api/v1/disponibilidades?idDocente=${otro.idDocente}&idPeriodo=${periodo.idPeriodo}`,
    );
    expect(ajena.status).toBe(403);
    const propia = await docente.agente.get(`/api/v1/disponibilidades?idPeriodo=${periodo.idPeriodo}`);
    expect(propia.status).toBe(200);
    expect(propia.body.data.every((fila: { idDocente: string }) => fila.idDocente === elena.idDocente)).toBe(true);
    expect(propia.body.situacion).toBe('DOCUMENTADA');

    const cobertura = await operador.agente.get(`/api/v1/disponibilidades/cobertura?idPeriodo=${periodo.idPeriodo}`);
    const sinDatos = cobertura.body.data.find((fila: { idDocente: string }) => fila.idDocente === otro.idDocente);
    expect(sinDatos.situacion).toBe('NO_DOCUMENTADA');
    expect(cobertura.body.resumen.noDocumentada).toBeGreaterThan(0);
  });

  it('rechaza franjas inválidas o cruzadas y una regla vigente sin fuente', async () => {
    const operador = await entrar('luis.huaman@fmh.upla.edu.pe');
    const docentes = await operador.agente.get('/api/v1/docentes?pageSize=100&q=Rojas');
    const elena = docentes.body.data[0];
    const periodos = await operador.agente.get('/api/v1/periodos?pageSize=20');
    const periodo = periodos.body.data.find((fila: { codigo: string }) => fila.codigo === '2026-II');
    const dedicaciones = await operador.agente.get('/api/v1/tipos-dedicacion');
    const invalida = await operador.agente
      .post('/api/v1/disponibilidades')
      .set('X-CSRF-Token', operador.csrf)
      .send({
        idDocente: elena.idDocente,
        idPeriodo: periodo.idPeriodo,
        diaSemana: 1,
        horaInicio: '12:00',
        horaFin: '08:00',
        fechaInicioVigencia: '2026-08-03',
      });
    expect(invalida.status).toBe(400);
    const cruce = await operador.agente
      .post('/api/v1/disponibilidades')
      .set('X-CSRF-Token', operador.csrf)
      .send({
        idDocente: elena.idDocente,
        idPeriodo: periodo.idPeriodo,
        diaSemana: 1,
        horaInicio: '08:00',
        horaFin: '10:00',
        fechaInicioVigencia: '2026-08-03',
        fechaFinVigencia: '2026-12-18',
      });
    expect(cruce.status).toBe(400);
    const regla = await operador.agente
      .post('/api/v1/reglas-carga')
      .set('X-CSRF-Token', operador.csrf)
      .send({
        idPeriodo: periodo.idPeriodo,
        idTipoDedicacion: dedicaciones.body[0].idTipoDedicacion,
        fechaInicioVigencia: '2026-08-03',
        estado: 'VIGENTE',
        horasMinimas: 8,
        horasMaximas: 40,
      });
    expect(regla.status).toBe(400);
    const pendiente = await operador.agente
      .post('/api/v1/reglas-carga')
      .set('X-CSRF-Token', operador.csrf)
      .send({
        idPeriodo: periodo.idPeriodo,
        idTipoDedicacion: dedicaciones.body[0].idTipoDedicacion,
        fechaInicioVigencia: '2026-08-03',
        estado: 'PENDIENTE',
      });
    expect(pendiente.status).toBe(201);
    expect(pendiente.body.aplicaComoNorma).toBe(false);
    expect(pendiente.body.estado).toBe('PENDIENTE');
  });
});
