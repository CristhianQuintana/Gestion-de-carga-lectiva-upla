import { afterEach, describe, expect, it, vi } from 'vitest';

describe('permisos de interfaz', () => {
  afterEach(() => {
    vi.resetModules();
    vi.unstubAllEnvs();
  });

  it('no concede un permiso que el servidor no entregó', async () => {
    const { tienePermiso } = await import('./client');
    expect(tienePermiso(['periodos:leer'], 'usuarios:crear')).toBe(false);
    expect(tienePermiso(['usuarios:crear'], 'usuarios:crear')).toBe(true);
    expect(tienePermiso(undefined, 'panel:ver')).toBe(false);
  });

  it('usa VITE_API_URL como base sin duplicar /api/v1', async () => {
    vi.stubEnv('VITE_API_URL', 'https://backend-eodu.onrender.com/api/v1');
    const { apiUrl } = await import('./client');
    expect(apiUrl('/autenticacion/login')).toBe(
      'https://backend-eodu.onrender.com/api/v1/autenticacion/login',
    );
    expect(apiUrl('/autenticacion/login')).not.toContain('/api/v1/api/v1');
  });

  it('por defecto usa /api/v1 para el proxy local de Vite', async () => {
    vi.stubEnv('VITE_API_URL', '');
    const { apiUrl } = await import('./client');
    expect(apiUrl('/periodos')).toBe('/api/v1/periodos');
  });
});
