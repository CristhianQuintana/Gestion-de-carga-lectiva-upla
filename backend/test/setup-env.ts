process.env.DATABASE_URL ??=
  'postgresql://upla:upla_dev@localhost:5432/upla_carga?schema=public';
process.env.FRONTEND_ORIGIN ??= 'http://localhost:5173';
process.env.SESSION_TTL_MINUTES ??= '30';
process.env.COOKIE_SECURE ??= 'false';
process.env.SWAGGER_ENABLED ??= 'false';
process.env.SEED_PASSWORD ??= 'Cambiar.Esta.Clave.2026';
process.env.NODE_ENV ??= 'test';
