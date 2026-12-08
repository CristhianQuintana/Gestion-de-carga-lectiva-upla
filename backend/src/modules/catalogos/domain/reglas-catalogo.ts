export const ESTADOS_PERIODO = [
  'PLANIFICACION',
  'ACTIVO',
  'CERRADO',
  'INACTIVO',
] as const;

export type EstadoPeriodo = (typeof ESTADOS_PERIODO)[number];

export const ESTADOS_SECCION = [
  'PLANIFICADA',
  'ACTIVA',
  'CERRADA',
  'INACTIVA',
] as const;

export type EstadoSeccion = (typeof ESTADOS_SECCION)[number];

export const TIPOS_COMPONENTE = ['TEORIA', 'PRACTICA'] as const;
export type TipoComponente = (typeof TIPOS_COMPONENTE)[number];

export type ResultadoRegla =
  | { ok: true }
  | { ok: false; mensaje: string };

export function validarPeriodo(input: {
  fechaInicio: string;
  fechaFin: string;
  estado: string;
}): ResultadoRegla {
  if (!ESTADOS_PERIODO.includes(input.estado as EstadoPeriodo)) {
    return { ok: false, mensaje: 'El estado del periodo no está permitido.' };
  }
  const inicio = Date.parse(`${input.fechaInicio}T00:00:00.000Z`);
  const fin = Date.parse(`${input.fechaFin}T00:00:00.000Z`);
  if (Number.isNaN(inicio) || Number.isNaN(fin)) {
    return { ok: false, mensaje: 'Las fechas del periodo no son válidas.' };
  }
  if (fin < inicio) {
    return {
      ok: false,
      mensaje: 'La fecha de fin debe ser posterior o igual a la fecha de inicio.',
    };
  }
  return { ok: true };
}

export function validarHorasNoNegativas(
  horasTeoricas: number | null | undefined,
  horasPracticas: number | null | undefined,
): ResultadoRegla {
  if (horasTeoricas != null && (!Number.isFinite(horasTeoricas) || horasTeoricas < 0)) {
    return { ok: false, mensaje: 'Las horas teóricas no pueden ser negativas.' };
  }
  if (horasPracticas != null && (!Number.isFinite(horasPracticas) || horasPracticas < 0)) {
    return { ok: false, mensaje: 'Las horas prácticas no pueden ser negativas.' };
  }
  return { ok: true };
}

export function validarComponente(tipo: string, horas: number): ResultadoRegla {
  if (!TIPOS_COMPONENTE.includes(tipo as TipoComponente)) {
    return {
      ok: false,
      mensaje: 'El componente debe ser TEORIA o PRACTICA.',
    };
  }
  if (!Number.isFinite(horas) || horas <= 0) {
    return {
      ok: false,
      mensaje: 'Las horas requeridas del componente deben ser mayores que cero.',
    };
  }
  return { ok: true };
}

export function validarEstadoSeccion(estado: string): ResultadoRegla {
  if (!ESTADOS_SECCION.includes(estado as EstadoSeccion)) {
    return { ok: false, mensaje: 'El estado de la sección no está permitido.' };
  }
  return { ok: true };
}

export function normalizarCodigo(codigo: string): string {
  return codigo.trim().toUpperCase();
}

export function fechaUtc(fecha: string): Date {
  return new Date(`${fecha}T00:00:00.000Z`);
}

export function formatearFecha(fecha: Date): string {
  const anio = fecha.getUTCFullYear();
  const mes = String(fecha.getUTCMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getUTCDate()).padStart(2, '0');
  return `${anio}-${mes}-${dia}`;
}
