import { tienePermiso } from './client';

describe('permisos de interfaz', () => {
  it('no concede un permiso que el servidor no entregó', () => {
    expect(tienePermiso(['periodos:leer'], 'usuarios:crear')).toBe(false);
    expect(tienePermiso(['usuarios:crear'], 'usuarios:crear')).toBe(true);
    expect(tienePermiso(undefined, 'panel:ver')).toBe(false);
  });
});
