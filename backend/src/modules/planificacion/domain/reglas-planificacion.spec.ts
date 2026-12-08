import {
  componentesCompletos,
  estadoDemanda,
  franjasSeSolapan,
  interpretarDisponibilidad,
  situacionSeccion,
  validarFranja,
  validarRegla,
} from './reglas-planificacion';

describe('reglas de planificación', () => {
  it('marca la demanda sin fuente como no sustentada', () => {
    expect(estadoDemanda(false)).toBe('NO_SUSTENTADA');
    expect(estadoDemanda(true)).toBe('DOCUMENTADA');
  });

  it('rechaza una franja cuyo fin no es posterior al inicio', () => {
    const resultado = validarFranja({
      diaSemana: 1,
      horaInicio: '10:00',
      horaFin: '10:00',
      fechaInicioVigencia: '2026-08-03',
    });
    expect(resultado.ok).toBe(false);
  });

  it('detecta cruce de franjas y permite que una empiece cuando la otra termina', () => {
    expect(franjasSeSolapan('08:00', '12:00', '11:00', '13:00')).toBe(true);
    expect(franjasSeSolapan('08:00', '12:00', '12:00', '14:00')).toBe(false);
  });

  it('trata la sección sin componentes como incompleta aunque exista demanda', () => {
    const situacion = situacionSeccion({
      horasTeoricas: 4,
      horasPracticas: 4,
      componentes: [],
      demandas: [{ estado: 'DOCUMENTADA', tieneFuente: true }],
    });
    expect(situacion).toBe('INCOMPLETA');
    expect(componentesCompletos({ horasTeoricas: 2, horasPracticas: 0, componentes: [] })).toBe(false);
  });

  it('distingue sección completa, sin demanda y no sustentada', () => {
    const base = {
      horasTeoricas: 2,
      horasPracticas: 2,
      componentes: [
        { tipo: 'TEORIA', horas: 2, activo: true },
        { tipo: 'PRACTICA', horas: 2, activo: true },
      ],
    };
    expect(situacionSeccion({ ...base, demandas: [] })).toBe('SIN_DEMANDA');
    expect(
      situacionSeccion({
        ...base,
        demandas: [{ estado: 'NO_SUSTENTADA', tieneFuente: false }],
      }),
    ).toBe('NO_SUSTENTADA');
    expect(
      situacionSeccion({
        ...base,
        demandas: [{ estado: 'DOCUMENTADA', tieneFuente: true }],
      }),
    ).toBe('COMPLETA');
  });

  it('no interpreta la ausencia de franjas como disponibilidad', () => {
    expect(interpretarDisponibilidad(0, 0)).toBe('NO_DOCUMENTADA');
    expect(interpretarDisponibilidad(2, 0)).toBe('SIN_SUSTENTO');
    expect(interpretarDisponibilidad(2, 2)).toBe('DOCUMENTADA');
  });

  it('impide declarar vigente una regla sin fuente normativa', () => {
    const resultado = validarRegla({
      estado: 'VIGENTE',
      horasMinimas: 8,
      horasMaximas: 40,
      fuenteNormativa: '   ',
      fechaInicioVigencia: '2026-08-03',
    });
    expect(resultado.ok).toBe(false);
    const pendiente = validarRegla({
      estado: 'PENDIENTE',
      horasMinimas: null,
      horasMaximas: null,
      fuenteNormativa: null,
      fechaInicioVigencia: '2026-08-03',
    });
    expect(pendiente.ok).toBe(true);
  });
});
