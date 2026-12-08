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

describe('Sprint 4 — propuesta, revisión, decisión y reportes', () => {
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

  async function periodoActivo(agente: { get: (url: string) => request.Test }) {
    const periodos = await agente.get('/api/v1/periodos?pageSize=20');
    return periodos.body.data.find((fila: { codigo: string }) => fila.codigo === '2026-II');
  }

  it('informa N/A cuando el denominador es cero y no mezcla pretest con postest', async () => {
    const operador = await entrar('luis.huaman@fmh.upla.edu.pe');
    const periodo = await periodoActivo(operador.agente);
    const lectura = await operador.agente.get(`/api/v1/evaluacion/indicadores?idPeriodo=${periodo.idPeriodo}`);
    expect(lectura.status).toBe(200);
    expect(lectura.body.gl.find((fila: { codigo: string }) => fila.codigo === 'GL-7')).toBeTruthy();
    const si2 = lectura.body.si.find((fila: { codigo: string }) => fila.codigo === 'SI-2');
    expect(si2.etiqueta).toBe('N/A');
    expect(si2.valor).toBeNull();
    expect(lectura.body.combinado).toBeUndefined();

    const pretest = await operador.agente
      .post('/api/v1/evaluacion/capturas')
      .set('X-CSRF-Token', operador.csrf)
      .send({ fase: 'PRETEST', idPeriodo: periodo.idPeriodo, codigoExpediente: 'EXP-E2E-001' });
    const postest = await operador.agente
      .post('/api/v1/evaluacion/capturas')
      .set('X-CSRF-Token', operador.csrf)
      .send({ fase: 'POSTEST', idPeriodo: periodo.idPeriodo, codigoExpediente: 'EXP-E2E-001' });
    expect([200, 201]).toContain(pretest.status);
    expect([200, 201]).toContain(postest.status);
    expect(postest.body.registros.PRETEST.length).toBeGreaterThan(0);
    expect(postest.body.registros.POSTEST.length).toBeGreaterThan(0);
    expect(postest.body.registros.PRETEST[0].codigoExpediente).toBe('EXP-E2E-001');

    const evidencia = await operador.agente.get(`/api/v1/evaluacion/evidencia?fase=PRETEST&idPeriodo=${periodo.idPeriodo}`);
    expect(evidencia.status).toBe(200);
    expect(evidencia.text).toContain('PRETEST');
    expect(evidencia.text).not.toContain('POSTEST');
    const mezclada = await operador.agente.get(`/api/v1/evaluacion/evidencia?idPeriodo=${periodo.idPeriodo}`);
    expect(mezclada.status).toBe(400);

    const docente = await entrar('elena.rojas@fmh.upla.edu.pe');
    const ajena = await docente.agente.get(`/api/v1/evaluacion/indicadores?idPeriodo=${periodo.idPeriodo}`);
    expect(ajena.status).toBe(403);
  });

  it('congela la propuesta, exige revisión y solo deja una decisión de la versión exacta', async () => {
    const operador = await entrar('luis.huaman@fmh.upla.edu.pe');
    const periodo = await periodoActivo(operador.agente);
    const vivas = await operador.agente.get(`/api/v1/asignaciones?pageSize=100&idPeriodo=${periodo.idPeriodo}`);
    const horasVivas = vivas.body.data.reduce((total: number, fila: { horasAsignadas: number }) => total + fila.horasAsignadas, 0);
    const creada = await operador.agente
      .post('/api/v1/propuestas')
      .set('X-CSRF-Token', operador.csrf)
      .send({ idPeriodo: periodo.idPeriodo, titulo: `' OR 1=1 -- <script>alert(1)</script>` });
    expect(creada.status).toBe(201);
    expect(creada.body.titulo).toContain('<script>alert(1)</script>');
    const version = creada.body.versiones[0];
    expect(version.resumen.horasAsignadas).toBe(horasVivas);
    expect(version.resumen.horasCubiertas).toBeLessThanOrEqual(version.resumen.horasRequeridas);

    const enviada = await operador.agente
      .post(`/api/v1/propuestas/${creada.body.idPropuesta}/versiones/${version.idVersion}/enviar`)
      .set('X-CSRF-Token', operador.csrf)
      .send({});
    expect(enviada.status).toBe(201);
    expect(enviada.body.estadoActual).toBe('EN_REVISION');
    const edicion = await operador.agente
      .post(`/api/v1/propuestas/${creada.body.idPropuesta}/versiones/${version.idVersion}/instantanea`)
      .set('X-CSRF-Token', operador.csrf)
      .send({});
    expect(edicion.status).toBe(400);

    const aprobador = await entrar('jorge.palomino@fmh.upla.edu.pe');
    const sinRevision = await aprobador.agente
      .post(`/api/v1/propuestas/${creada.body.idPropuesta}/versiones/${version.idVersion}/decision`)
      .set('X-CSRF-Token', aprobador.csrf)
      .send({ resultado: 'APROBADA', motivo: 'Intento antes del dictamen conforme.' });
    expect(sinRevision.status).toBe(400);

    const revisor = await entrar('maria.cardenas@fmh.upla.edu.pe');
    const dictamen = await revisor.agente
      .post(`/api/v1/propuestas/${creada.body.idPropuesta}/versiones/${version.idVersion}/revision`)
      .set('X-CSRF-Token', revisor.csrf)
      .send({ dictamen: 'CONFORME', comentario: 'La cobertura de la versión enviada es consistente.' });
    expect(dictamen.status).toBe(201);
    expect(dictamen.body.estadoActual).toBe('REVISADA');

    const alterada = await aprobador.agente
      .post(`/api/v1/propuestas/${creada.body.idPropuesta}/versiones/${version.idVersion}/decision`)
      .set('X-CSRF-Token', aprobador.csrf)
      .send({ resultado: 'APROBADA', motivo: 'Decisión de la versión revisada.', estado: 'APROBADA', aprobadorId: '1' });
    expect(alterada.status).toBe(400);

    for (const correo of ['luis.huaman@fmh.upla.edu.pe', 'ada.quispe@fmh.upla.edu.pe', 'pedro.salinas@fmh.upla.edu.pe', 'maria.cardenas@fmh.upla.edu.pe']) {
      const actor = await entrar(correo);
      const denegada = await actor.agente
        .post(`/api/v1/propuestas/${creada.body.idPropuesta}/versiones/${version.idVersion}/decision`)
        .set('X-CSRF-Token', actor.csrf)
        .send({ resultado: 'APROBADA', motivo: 'Este rol no decide la propuesta.' });
      expect(denegada.status).toBe(403);
    }

    const cuerpo = { resultado: 'APROBADA', motivo: 'Se aprueba exactamente la versión revisada.' };
    const [primera, segunda] = await Promise.all([
      aprobador.agente.post(`/api/v1/propuestas/${creada.body.idPropuesta}/versiones/${version.idVersion}/decision`).set('X-CSRF-Token', aprobador.csrf).send(cuerpo),
      aprobador.agente.post(`/api/v1/propuestas/${creada.body.idPropuesta}/versiones/${version.idVersion}/decision`).set('X-CSRF-Token', aprobador.csrf).send(cuerpo),
    ]);
    const estados = [primera.status, segunda.status].sort((a, b) => a - b);
    expect(estados[0]).toBe(201);
    expect([400, 409]).toContain(estados[1]);
    const aprobada = [primera, segunda].find((respuesta) => respuesta.status === 201);
    expect(aprobada?.body.estadoActual).toBe('APROBADA');
    expect(aprobada?.body.versiones[0].decision.decididoPor).toContain('Palomino');

    const congelada = await operador.agente
      .post(`/api/v1/propuestas/${creada.body.idPropuesta}/versiones/${version.idVersion}/instantanea`)
      .set('X-CSRF-Token', operador.csrf)
      .send({});
    expect(congelada.status).toBe(400);

    const reporte = await operador.agente.get(`/api/v1/reportes/cobertura?idVersion=${version.idVersion}`);
    expect(reporte.status).toBe(200);
    expect(reporte.body.origen).toBe('version_congelada');
    expect(reporte.body.resumen.horasCubiertas).toBe(version.resumen.horasCubiertas);
    expect(reporte.body.resumen.horasAsignadas).toBe(version.resumen.horasAsignadas);
    const csv = await operador.agente.get(`/api/v1/reportes/exportar?idVersion=${version.idVersion}&formato=csv`);
    expect(csv.status).toBe(200);
    expect(csv.headers['content-type']).toContain('text/csv');
    expect(csv.text).toContain('Rojas, Elena');
    expect(csv.text).toContain('DOC-2401');
    const pdf = await operador.agente
      .get(`/api/v1/reportes/exportar?idVersion=${version.idVersion}&formato=pdf`)
      .buffer(true)
      .parse((respuesta, callback) => {
        const trozos: Buffer[] = [];
        respuesta.on('data', (trozo: Buffer) => trozos.push(trozo));
        respuesta.on('end', () => callback(null, Buffer.concat(trozos)));
      });
    expect(pdf.status).toBe(200);
    expect(pdf.body.subarray(0, 5).toString()).toBe('%PDF-');

    const docente = await entrar('elena.rojas@fmh.upla.edu.pe');
    expect((await docente.agente.get('/api/v1/propuestas')).status).toBe(403);
    expect((await docente.agente.get(`/api/v1/reportes/exportar?idVersion=${version.idVersion}&formato=csv`)).status).toBe(403);
    const admin = await entrar('ada.quispe@fmh.upla.edu.pe');
    expect((await admin.agente.get(`/api/v1/reportes/exportar?idVersion=${version.idVersion}&formato=pdf`)).status).toBe(403);
    const auditor = await entrar('pedro.salinas@fmh.upla.edu.pe');
    const alta = await auditor.agente.post('/api/v1/propuestas').set('X-CSRF-Token', auditor.csrf).send({ idPeriodo: periodo.idPeriodo, titulo: 'El auditor no crea propuestas.' });
    expect(alta.status).toBe(403);
  });

  it('devuelve con observaciones, conserva la versión y permite otra sin borrarla', async () => {
    const operador = await entrar('luis.huaman@fmh.upla.edu.pe');
    const revisor = await entrar('maria.cardenas@fmh.upla.edu.pe');
    const aprobador = await entrar('jorge.palomino@fmh.upla.edu.pe');
    const periodo = await periodoActivo(operador.agente);
    const creada = await operador.agente
      .post('/api/v1/propuestas')
      .set('X-CSRF-Token', operador.csrf)
      .send({ idPeriodo: periodo.idPeriodo, titulo: 'Propuesta devuelta para corregir la carga' });
    const version = creada.body.versiones[0];
    await operador.agente
      .post(`/api/v1/propuestas/${creada.body.idPropuesta}/versiones/${version.idVersion}/enviar`)
      .set('X-CSRF-Token', operador.csrf)
      .send({});
    const observada = await revisor.agente
      .post(`/api/v1/propuestas/${creada.body.idPropuesta}/versiones/${version.idVersion}/revision`)
      .set('X-CSRF-Token', revisor.csrf)
      .send({
        dictamen: 'OBSERVADA',
        comentario: 'Faltan componentes de práctica por cubrir antes de un dictamen conforme.',
        observaciones: ['Completar la práctica de las secciones clínicas que siguen en cero.'],
      });
    expect(observada.status).toBe(201);
    expect(observada.body.estadoActual).toBe('OBSERVADA');
    const decision = await aprobador.agente
      .post(`/api/v1/propuestas/${creada.body.idPropuesta}/versiones/${version.idVersion}/decision`)
      .set('X-CSRF-Token', aprobador.csrf)
      .send({ resultado: 'APROBADA', motivo: 'No corresponde aprobar una versión observada.' });
    expect(decision.status).toBe(400);
    const siguiente = await operador.agente
      .post(`/api/v1/propuestas/${creada.body.idPropuesta}/versiones`)
      .set('X-CSRF-Token', operador.csrf)
      .send({});
    expect(siguiente.status).toBe(201);
    expect(siguiente.body.versiones).toHaveLength(2);
    expect(siguiente.body.versiones[0].estado).toBe('OBSERVADA');
    expect(siguiente.body.versiones[1].estado).toBe('BORRADOR');
    expect(siguiente.body.versiones[1].numero).toBe(2);
  });

  it('rechaza con motivo una versión revisada y deja el hecho en la auditoría', async () => {
    const operador = await entrar('luis.huaman@fmh.upla.edu.pe');
    const revisor = await entrar('maria.cardenas@fmh.upla.edu.pe');
    const aprobador = await entrar('jorge.palomino@fmh.upla.edu.pe');
    const periodo = await periodoActivo(operador.agente);
    const creada = await operador.agente
      .post('/api/v1/propuestas')
      .set('X-CSRF-Token', operador.csrf)
      .send({ idPeriodo: periodo.idPeriodo, titulo: 'Propuesta que se rechaza con motivo' });
    const version = creada.body.versiones[0];
    await operador.agente.post(`/api/v1/propuestas/${creada.body.idPropuesta}/versiones/${version.idVersion}/enviar`).set('X-CSRF-Token', operador.csrf).send({});
    await revisor.agente
      .post(`/api/v1/propuestas/${creada.body.idPropuesta}/versiones/${version.idVersion}/revision`)
      .set('X-CSRF-Token', revisor.csrf)
      .send({ dictamen: 'CONFORME', comentario: 'La revisión documental está completa para decidir.' });
    const rechazo = await aprobador.agente
      .post(`/api/v1/propuestas/${creada.body.idPropuesta}/versiones/${version.idVersion}/decision`)
      .set('X-CSRF-Token', aprobador.csrf)
      .send({ resultado: 'RECHAZADA', motivo: 'La dirección observa que la cobertura clínica sigue incompleta.' });
    expect(rechazo.status).toBe(201);
    expect(rechazo.body.estadoActual).toBe('RECHAZADA');
    expect(rechazo.body.versiones[0].decision.resultado).toBe('RECHAZADA');

    const auditor = await entrar('pedro.salinas@fmh.upla.edu.pe');
    const eventos = await auditor.agente.get('/api/v1/auditoria?pageSize=100&q=ENVIAR');
    expect(eventos.status).toBe(200);
    expect(eventos.body.data.some((fila: { accion: string; usuario: string | null }) => fila.accion === 'ENVIAR' && String(fila.usuario).includes('luis.huaman@fmh.upla.edu.pe'))).toBe(true);
    const denegados = await auditor.agente.get('/api/v1/auditoria?pageSize=100&q=DENEGADO');
    expect(denegados.body.data.length).toBeGreaterThan(0);
    expect(JSON.stringify(denegados.body)).not.toContain(CLAVE);
    const borrado = await auditor.agente.delete('/api/v1/auditoria/1').set('X-CSRF-Token', auditor.csrf);
    expect(borrado.status).toBe(404);
  });
});
