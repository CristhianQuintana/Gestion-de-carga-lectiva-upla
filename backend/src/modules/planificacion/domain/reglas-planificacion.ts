export const ESTADOS_DEMANDA = ['DOCUMENTADA', 'NO_SUSTENTADA', 'INACTIVA'] as const;
export const ESTADOS_REGLA = ['PENDIENTE', 'VIGENTE', 'INACTIVA'] as const;
export const TIPOS_FUENTE = ['DEMANDA', 'DISPONIBILIDAD', 'PERFIL', 'NORMATIVA'] as const;

export type EstadoDemanda = (typeof ESTADOS_DEMANDA)[number];
export type EstadoRegla = (typeof ESTADOS_REGLA)[number];
export type SituacionSeccion = 'COMPLETA' | 'INCOMPLETA' | 'NO_SUSTENTADA' | 'SIN_DEMANDA';
export type SituacionDisponibilidad = 'DOCUMENTADA' | 'SIN_SUSTENTO' | 'NO_DOCUMENTADA';

export type ResultadoRegla = { ok: true } | { ok: false; mensaje: string };

export function estadoDemanda(tieneFuente: boolean): 'DOCUMENTADA' | 'NO_SUSTENTADA' {
  return tieneFuente ? 'DOCUMENTADA' : 'NO_SUSTENTADA';
}

export function minutosDeHora(hora: string): number | null {
  const coincidencia = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(hora);
  if (!coincidencia) {
    return null;
  }
  return Number(coincidencia[1]) * 60 + Number(coincidencia[2]);
}

export function validarFranja(input: {
  diaSemana: number;
  horaInicio: string;
  horaFin: string;
  fechaInicioVigencia: string;
  fechaFinVigencia?: string | null;
}): ResultadoRegla {
  if (!Number.isInteger(input.diaSemana) || input.diaSemana < 1 || input.diaSemana > 7) {
    return { ok: false, mensaje: 'El día de la semana debe estar entre 1 (lunes) y 7 (domingo).' };
  }
  const inicio = minutosDeHora(input.horaInicio);
  const fin = minutosDeHora(input.horaFin);
  if (inicio == null || fin == null) {
    return { ok: false, mensaje: 'Las horas deben usar el formato HH:MM.' };
  }
  if (fin <= inicio) {
    return { ok: false, mensaje: 'La hora de fin debe ser posterior a la hora de inicio.' };
  }
  if (input.fechaFinVigencia && input.fechaFinVigencia < input.fechaInicioVigencia) {
    return { ok: false, mensaje: 'La vigencia final no puede ser anterior a la vigencia inicial.' };
  }
  return { ok: true };
}

export function franjasSeSolapan(
  aInicio: string,
  aFin: string,
  bInicio: string,
  bFin: string,
): boolean {
  const inicioA = minutosDeHora(aInicio);
  const finA = minutosDeHora(aFin);
  const inicioB = minutosDeHora(bInicio);
  const finB = minutosDeHora(bFin);
  if (inicioA == null || finA == null || inicioB == null || finB == null) {
    return false;
  }
  return inicioA < finB && inicioB < finA;
}

export function vigenciasSeCruzan(
  aInicio: string,
  aFin: string | null,
  bInicio: string,
  bFin: string | null,
): boolean {
  const hastaA = aFin ?? '9999-12-31';
  const hastaB = bFin ?? '9999-12-31';
  return aInicio <= hastaB && bInicio <= hastaA;
}

export function componentesCompletos(input: {
  horasTeoricas: number;
  horasPracticas: number;
  componentes: { tipo: string; horas: number; activo: boolean }[];
}): boolean {
  const activos = input.componentes.filter((componente) => componente.activo && componente.horas > 0);
  if (activos.length === 0) {
    return false;
  }
  const teoria = activos
    .filter((componente) => componente.tipo === 'TEORIA')
    .reduce((suma, componente) => suma + componente.horas, 0);
  const practica = activos
    .filter((componente) => componente.tipo === 'PRACTICA')
    .reduce((suma, componente) => suma + componente.horas, 0);
  if (input.horasTeoricas > 0 && teoria <= 0) {
    return false;
  }
  if (input.horasPracticas > 0 && practica <= 0) {
    return false;
  }
  return true;
}

export function situacionSeccion(input: {
  horasTeoricas: number;
  horasPracticas: number;
  componentes: { tipo: string; horas: number; activo: boolean }[];
  demandas: { estado: string; tieneFuente: boolean }[];
}): SituacionSeccion {
  if (!componentesCompletos(input)) {
    return 'INCOMPLETA';
  }
  const vigentes = input.demandas.filter((demanda) => demanda.estado !== 'INACTIVA');
  if (vigentes.length === 0) {
    return 'SIN_DEMANDA';
  }
  if (!vigentes.some((demanda) => demanda.tieneFuente && demanda.estado === 'DOCUMENTADA')) {
    return 'NO_SUSTENTADA';
  }
  return 'COMPLETA';
}

export function interpretarDisponibilidad(
  total: number,
  conFuente: number,
): SituacionDisponibilidad {
  if (total <= 0) {
    return 'NO_DOCUMENTADA';
  }
  if (conFuente >= total) {
    return 'DOCUMENTADA';
  }
  return 'SIN_SUSTENTO';
}

export function mensajeDisponibilidad(situacion: SituacionDisponibilidad): string {
  if (situacion === 'NO_DOCUMENTADA') {
    return 'No hay franjas registradas para este docente y periodo. Eso no significa que esté disponible.';
  }
  if (situacion === 'SIN_SUSTENTO') {
    return 'Hay franjas registradas sin fuente de sustento. No se consideran disponibilidad documentada.';
  }
  return 'La disponibilidad mostrada corresponde a franjas registradas con sustento.';
}

export function validarRegla(input: {
  estado: string;
  horasMinimas: number | null;
  horasMaximas: number | null;
  fuenteNormativa: string | null;
  fechaInicioVigencia: string;
  fechaFinVigencia?: string | null;
}): ResultadoRegla {
  if (!ESTADOS_REGLA.includes(input.estado as EstadoRegla)) {
    return { ok: false, mensaje: 'El estado de la regla no está permitido.' };
  }
  if (input.fechaFinVigencia && input.fechaFinVigencia < input.fechaInicioVigencia) {
    return { ok: false, mensaje: 'La vigencia final de la regla no puede ser anterior a la inicial.' };
  }
  if (input.estado !== 'VIGENTE') {
    return { ok: true };
  }
  if (!input.fuenteNormativa?.trim()) {
    return {
      ok: false,
      mensaje:
        'Una regla vigente exige fuente normativa. Sin fuente permanece pendiente y no autoriza ni bloquea la carga.',
    };
  }
  if (input.horasMinimas == null || input.horasMaximas == null) {
    return { ok: false, mensaje: 'Una regla vigente exige horas mínimas y máximas.' };
  }
  if (input.horasMinimas < 0 || input.horasMaximas < input.horasMinimas) {
    return { ok: false, mensaje: 'El rango de horas no es válido.' };
  }
  return { ok: true };
}

export function horaUtc(hora: string): Date {
  return new Date(`1970-01-01T${hora}:00.000Z`);
}

export function formatearHora(fecha: Date): string {
  const horas = String(fecha.getUTCHours()).padStart(2, '0');
  const minutos = String(fecha.getUTCMinutes()).padStart(2, '0');
  return `${horas}:${minutos}`;
}
