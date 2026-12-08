import {
  validarComponente,
  validarHorasNoNegativas,
  validarPeriodo,
} from './reglas-catalogo';

describe('reglas de catálogo', () => {
  it('rechaza un periodo cuya fecha fin es anterior al inicio', () => {
    const resultado = validarPeriodo({
      fechaInicio: '2026-08-01',
      fechaFin: '2026-07-01',
      estado: 'ACTIVO',
    });
    expect(resultado.ok).toBe(false);
  });

  it('acepta un periodo con fechas consistentes', () => {
    expect(
      validarPeriodo({
        fechaInicio: '2026-08-01',
        fechaFin: '2026-12-15',
        estado: 'ACTIVO',
      }).ok,
    ).toBe(true);
  });

  it('rechaza estados de periodo no permitidos', () => {
    expect(
      validarPeriodo({
        fechaInicio: '2026-08-01',
        fechaFin: '2026-12-15',
        estado: 'APROBADO',
      }).ok,
    ).toBe(false);
  });

  it('separa teoría y práctica y no admite horas negativas', () => {
    expect(validarHorasNoNegativas(-1, 2).ok).toBe(false);
    expect(validarHorasNoNegativas(2, 4).ok).toBe(true);
  });

  it('exige componente TEORIA o PRACTICA con horas mayores que cero', () => {
    expect(validarComponente('TEORIA', 0).ok).toBe(false);
    expect(validarComponente('LABORATORIO', 2).ok).toBe(false);
    expect(validarComponente('PRACTICA', 4).ok).toBe(true);
  });
});
