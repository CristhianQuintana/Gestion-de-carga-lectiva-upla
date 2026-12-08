import { LimitadorIntentos, contrasenaCumplePolitica, normalizarCorreo } from './credenciales';
import { tienePermiso, tieneTodos } from './permisos';

describe('credenciales', () => {
  it('normaliza el correo sin distinguir mayúsculas', () => {
    expect(normalizarCorreo('  Admin@UPLA.edu.pe ')).toBe('admin@upla.edu.pe');
  });

  it('exige longitud, mayúscula, minúscula y número', () => {
    expect(contrasenaCumplePolitica('corta1A')).toBe(false);
    expect(contrasenaCumplePolitica('sinnumeroAAA')).toBe(false);
    expect(contrasenaCumplePolitica('Cambiar.Esta.Clave.2026')).toBe(true);
  });

  it('bloquea el quinto fallo dentro de la ventana y libera al vencer', () => {
    const limitador = new LimitadorIntentos(5, 1_000);
    const clave = limitador.clave('127.0.0.1', 'Admin@UPLA.edu.pe');
    for (let i = 0; i < 5; i += 1) {
      limitador.registrarFallo(clave, 0);
    }
    expect(limitador.estaBloqueado(clave, 500)).toBe(true);
    expect(limitador.estaBloqueado(clave, 1_001)).toBe(false);
    limitador.registrarFallo(clave, 0);
    limitador.reiniciar(clave);
    expect(limitador.estaBloqueado(clave, 10)).toBe(false);
  });
});

describe('autorización', () => {
  it('niega un permiso que el usuario no tiene', () => {
    expect(tienePermiso(['periodos:leer'], 'usuarios:crear')).toBe(false);
  });

  it('exige todos los permisos declarados', () => {
    expect(tieneTodos(['a', 'b'], ['a', 'b'])).toBe(true);
    expect(tieneTodos(['a'], ['a', 'b'])).toBe(false);
  });
});
