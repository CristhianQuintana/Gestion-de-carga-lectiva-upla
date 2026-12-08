import { evaluarAsignacion, horasCubiertas } from './reglas-asignacion';

const base = {
  periodoHabilitado: true,
  relacionValida: true,
  horasComponente: 4,
  horasYaCubiertas: 0,
  demandaDocumentada: true,
  seccionCompleta: true,
  bloques: [{ diaSemana: 1, horaInicio: '08:00', horaFin: '10:00' }],
  bloquesDocente: [],
  franjasDocumentadas: [{ diaSemana: 1, horaInicio: '07:00', horaFin: '11:00' }],
  requisitosObligatorios: [],
  horasDocenteEnPeriodo: 0,
  rangoVigente: null,
  excepcionesAutorizadas: [],
};

describe('cálculo de asignación', () => {
  it('toma las horas del componente y no deja que una segunda asignación duplique la cobertura', () => {
    const evaluacion = evaluarAsignacion(base);
    expect(evaluacion.horasAsignadas).toBe(4);
    expect(horasCubiertas(4, [4, 4])).toBe(4);
    const duplicada = evaluarAsignacion({ ...base, horasYaCubiertas: 4 });
    expect(duplicada.puedeConfirmar).toBe(false);
    expect(duplicada.alertas.some((alerta) => alerta.codigo === 'COBERTURA')).toBe(true);
  });

  it('bloquea el solapamiento y lo levanta solo con una excepción de ese código', () => {
    const cruce = evaluarAsignacion({
      ...base,
      bloquesDocente: [{ diaSemana: 1, horaInicio: '09:00', horaFin: '12:00' }],
    });
    expect(cruce.puedeConfirmar).toBe(false);
    const exceptuado = evaluarAsignacion({
      ...base,
      bloquesDocente: [{ diaSemana: 1, horaInicio: '09:00', horaFin: '12:00' }],
      excepcionesAutorizadas: ['SOLAPAMIENTO'],
    });
    expect(exceptuado.puedeConfirmar).toBe(true);
    const otra = evaluarAsignacion({
      ...base,
      bloquesDocente: [{ diaSemana: 1, horaInicio: '09:00', horaFin: '12:00' }],
      excepcionesAutorizadas: ['PERFIL'],
    });
    expect(otra.puedeConfirmar).toBe(false);
  });

  it('no trata la falta de franjas como disponibilidad y bloquea un bloque fuera de lo documentado', () => {
    const sinDatos = evaluarAsignacion({ ...base, franjasDocumentadas: [] });
    expect(sinDatos.alertas.find((alerta) => alerta.codigo === 'DISPONIBILIDAD')?.nivel).toBe('BLOQUEO');
    const fuera = evaluarAsignacion({
      ...base,
      franjasDocumentadas: [{ diaSemana: 1, horaInicio: '14:00', horaFin: '18:00' }],
    });
    expect(fuera.puedeConfirmar).toBe(false);
  });

  it('exige la verificación vigente del requisito obligatorio', () => {
    const sinPerfil = evaluarAsignacion({
      ...base,
      requisitosObligatorios: [{ cumple: false, vigente: true }],
    });
    expect(sinPerfil.alertas.some((alerta) => alerta.codigo === 'PERFIL' && alerta.nivel === 'BLOQUEO')).toBe(true);
    const vencido = evaluarAsignacion({
      ...base,
      requisitosObligatorios: [{ cumple: true, vigente: false }],
    });
    expect(vencido.puedeConfirmar).toBe(false);
    const sinRequisito = evaluarAsignacion(base);
    expect(sinRequisito.alertas.some((alerta) => alerta.codigo === 'PERFIL')).toBe(false);
  });

  it('deja pendiente el rango sin norma vigente y distingue defecto de exceso', () => {
    const pendiente = evaluarAsignacion(base);
    expect(pendiente.alertas.some((alerta) => alerta.codigo === 'RANGO_PENDIENTE' && alerta.nivel === 'PENDIENTE')).toBe(
      true,
    );
    expect(pendiente.puedeConfirmar).toBe(true);

    const defecto = evaluarAsignacion({
      ...base,
      rangoVigente: { horasMinimas: 8, horasMaximas: 20 },
      horasDocenteEnPeriodo: 0,
    });
    expect(defecto.alertas.find((alerta) => alerta.codigo === 'RANGO')?.nivel).toBe('ADVERTENCIA');
    expect(defecto.puedeConfirmar).toBe(true);

    const exceso = evaluarAsignacion({
      ...base,
      rangoVigente: { horasMinimas: 1, horasMaximas: 6 },
      horasDocenteEnPeriodo: 4,
    });
    expect(exceso.alertas.find((alerta) => alerta.codigo === 'RANGO')?.nivel).toBe('BLOQUEO');
    expect(exceso.puedeConfirmar).toBe(false);
  });

  it('separa teoría y práctica al cubrir solo el componente indicado', () => {
    expect(horasCubiertas(4, [4])).toBe(4);
    expect(horasCubiertas(2, [])).toBe(0);
    expect(horasCubiertas(0, [4])).toBe(0);
  });
});
