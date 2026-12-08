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

describe('Sprint 1 — acceso y catálogos', () => {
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
    const respuesta = await agente
      .post('/api/v1/autenticacion/login')
      .send({ correo, contrasena: CLAVE });
    return {
      agente,
      respuesta,
      csrf: respuesta.status === 200 ? csrfDe(respuesta) : '',
    };
  }

  it('rechaza credenciales incorrectas y cuentas inexistentes con el mismo mensaje', async () => {
    const incorrecta = await request(http)
      .post('/api/v1/autenticacion/login')
      .send({ correo: 'ada.quispe@fmh.upla.edu.pe', contrasena: 'ClaveIncorrecta1' });
    const inexistente = await request(http)
      .post('/api/v1/autenticacion/login')
      .send({ correo: 'nadie@fmh.upla.edu.pe', contrasena: 'ClaveIncorrecta1' });
    expect(incorrecta.status).toBe(401);
    expect(inexistente.status).toBe(401);
    expect(incorrecta.body.message).toBe(inexistente.body.message);
  });

  it('exige sesión para consultar recursos', async () => {
    const respuesta = await request(http).get('/api/v1/periodos');
    expect(respuesta.status).toBe(401);
  });

  it('permite al operador registrar un periodo y rechaza duplicados y fechas inválidas', async () => {
    const login = await entrar('luis.huaman@fmh.upla.edu.pe');
    expect(login.respuesta.status).toBe(200);
    expect(login.respuesta.body.permisos).not.toContain('usuarios:crear');
    const { agente, csrf } = login;
    const codigo = `T${Date.now().toString().slice(-6)}`;
    const creado = await agente
      .post('/api/v1/periodos')
      .set('X-CSRF-Token', csrf)
      .send({
        codigo,
        nombre: 'Periodo académico auxiliar',
        fechaInicio: '2026-03-01',
        fechaFin: '2026-07-15',
        estado: 'PLANIFICACION',
      });
    expect(creado.status).toBe(201);
    const duplicado = await agente
      .post('/api/v1/periodos')
      .set('X-CSRF-Token', csrf)
      .send({
        codigo,
        nombre: 'Otro nombre',
        fechaInicio: '2026-03-01',
        fechaFin: '2026-07-15',
        estado: 'PLANIFICACION',
      });
    expect(duplicado.status).toBe(409);
    const fechas = await agente
      .post('/api/v1/periodos')
      .set('X-CSRF-Token', csrf)
      .send({
        codigo: `${codigo}B`,
        nombre: 'Fechas inválidas',
        fechaInicio: '2026-08-01',
        fechaFin: '2026-01-01',
        estado: 'ACTIVO',
      });
    expect(fechas.status).toBe(400);
    const elevacion = await agente
      .post('/api/v1/periodos')
      .set('X-CSRF-Token', csrf)
      .send({
        codigo: `${codigo}C`,
        nombre: 'Intento de elevación',
        fechaInicio: '2026-03-01',
        fechaFin: '2026-07-15',
        estado: 'ACTIVO',
        role: 'ADMINISTRADOR',
        isAdmin: true,
      });
    expect(elevacion.status).toBe(400);
  });

  it('niega al operador la creación de usuarios y al auditor la escritura', async () => {
    const sesionOperador = await entrar('luis.huaman@fmh.upla.edu.pe');
    const usuarios = await sesionOperador.agente
      .post('/api/v1/usuarios')
      .set('X-CSRF-Token', sesionOperador.csrf)
      .send({
        nombres: 'Nuevo',
        apellidos: 'Usuario',
        correo: `nuevo.${Date.now()}@fmh.upla.edu.pe`,
        contrasena: CLAVE,
        roles: ['OPERADOR'],
      });
    expect(usuarios.status).toBe(403);

    const sesionAuditor = await entrar('pedro.salinas@fmh.upla.edu.pe');
    const escritura = await sesionAuditor.agente
      .post('/api/v1/docentes')
      .set('X-CSRF-Token', sesionAuditor.csrf)
      .send({
        idTipoDedicacion: '1',
        codigoDocente: 'X-1',
        nombres: 'Ana',
        apellidos: 'Salazar',
      });
    expect(escritura.status).toBe(403);
    const lectura = await sesionAuditor.agente.get('/api/v1/auditoria');
    expect(lectura.status).toBe(200);
  });

  it('desactiva una cuenta, revoca su sesión e impide un nuevo ingreso', async () => {
    const sesionAdmin = await entrar('ada.quispe@fmh.upla.edu.pe');
    const correo = `temporal.${Date.now()}@fmh.upla.edu.pe`;
    const creado = await sesionAdmin.agente
      .post('/api/v1/usuarios')
      .set('X-CSRF-Token', sesionAdmin.csrf)
      .send({
        nombres: 'Camila',
        apellidos: 'Temporal',
        correo,
        contrasena: CLAVE,
        roles: ['DOCENTE'],
      });
    expect(creado.status).toBe(201);
    const sesionTemporal = await entrar(correo);
    expect(sesionTemporal.respuesta.status).toBe(200);
    await sesionAdmin.agente
      .patch(`/api/v1/usuarios/${creado.body.idUsuario}/estado`)
      .set('X-CSRF-Token', sesionAdmin.csrf)
      .send({ estado: false })
      .expect(200);
    const reutilizada = await sesionTemporal.agente.get('/api/v1/autenticacion/sesion');
    expect(reutilizada.status).toBe(401);
    const nuevoIntento = await request(http)
      .post('/api/v1/autenticacion/login')
      .send({ correo, contrasena: CLAVE });
    expect(nuevoIntento.status).toBe(401);
  });

  it('cierra sesión e impide reutilizarla', async () => {
    const activa = await entrar('maria.cardenas@fmh.upla.edu.pe');
    await activa.agente
      .post('/api/v1/autenticacion/logout')
      .set('X-CSRF-Token', activa.csrf)
      .expect(200);
    const despues = await activa.agente.get('/api/v1/autenticacion/sesion');
    expect(despues.status).toBe(401);
  });

  it('limita intentos repetidos de acceso', async () => {
    const correo = `fuerza.${Date.now()}@fmh.upla.edu.pe`;
    let ultimo = 0;
    for (let i = 0; i < 6; i += 1) {
      const respuesta = await request(http)
        .post('/api/v1/autenticacion/login')
        .send({ correo, contrasena: 'ClaveIncorrecta1' });
      ultimo = respuesta.status;
    }
    expect(ultimo).toBe(429);
  });
});
