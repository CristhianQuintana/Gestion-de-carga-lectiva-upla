export function validarEntorno(config: Record<string, unknown>) {
  const databaseUrl = String(config.DATABASE_URL ?? '');
  const frontendOrigin = String(config.FRONTEND_ORIGIN ?? '');
  if (!databaseUrl) {
    throw new Error('Falta la variable DATABASE_URL.');
  }
  if (!frontendOrigin) {
    throw new Error('Falta la variable FRONTEND_ORIGIN.');
  }
  return {
    DATABASE_URL: databaseUrl,
    FRONTEND_ORIGIN: frontendOrigin,
    PORT: Number(config.PORT ?? 3000),
    SESSION_TTL_MINUTES: Number(config.SESSION_TTL_MINUTES ?? 30),
    COOKIE_SECURE: String(config.COOKIE_SECURE ?? 'false'),
    SWAGGER_ENABLED: String(config.SWAGGER_ENABLED ?? 'true'),
    NODE_ENV: String(config.NODE_ENV ?? 'development'),
  };
}
