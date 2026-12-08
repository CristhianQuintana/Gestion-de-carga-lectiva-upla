import { franjasSeSolapan, minutosDeHora } from '../../planificacion/domain/reglas-planificacion';

export const NIVELES_ALERTA = ['BLOQUEO', 'ADVERTENCIA', 'PENDIENTE'] as const;
export type NivelAlerta = (typeof NIVELES_ALERTA)[number];

export const CODIGOS_EXCEPCION = ['SOLAPAMIENTO', 'DISPONIBILIDAD', 'PERFIL', 'RANGO', 'COBERTURA'] as const;
export type CodigoExcepcion = (typeof CODIGOS_EXCEPCION)[number];

export interface AlertaAsignacion {
  nivel: NivelAlerta;
  codigo: string;
  mensaje: string;
}

export interface BloqueHorario {
  diaSemana: number;
  horaInicio: string;
  horaFin: string;
}

export interface EvaluacionAsignacion {
  horasAsignadas: number;
  alertas: AlertaAsignacion[];
  puedeConfirmar: boolean;
}

export function horasCubiertas(requeridas: number, asignadas: readonly number[]): number {
  if (requeridas <= 0) {
    return 0;
  }
  const suma = asignadas.reduce((total, horas) => total + Math.max(0, horas), 0);
  return Math.min(requeridas, suma);
}

export function bloqueContenido(bloque: BloqueHorario, franja: BloqueHorario): boolean {
  if (bloque.diaSemana !== franja.diaSemana) {
    return false;
  }
  const inicio = minutosDeHora(bloque.horaInicio);
  const fin = minutosDeHora(bloque.horaFin);
  const franjaInicio = minutosDeHora(franja.horaInicio);
  const franjaFin = minutosDeHora(franja.horaFin);
  if (inicio == null || fin == null || franjaInicio == null || franjaFin == null) {
    return false;
  }
  return inicio >= franjaInicio && fin <= franjaFin;
}

export function bloquesSeCruzan(a: BloqueHorario, b: BloqueHorario): boolean {
  return a.diaSemana === b.diaSemana && franjasSeSolapan(a.horaInicio, a.horaFin, b.horaInicio, b.horaFin);
}

export function evaluarAsignacion(input: {
  periodoHabilitado: boolean;
  relacionValida: boolean;
  horasComponente: number;
  horasYaCubiertas: number;
  demandaDocumentada: boolean;
  seccionCompleta: boolean;
  bloques: BloqueHorario[];
  bloquesDocente: BloqueHorario[];
  franjasDocumentadas: BloqueHorario[];
  requisitosObligatorios: { cumple: boolean; vigente: boolean }[];
  horasDocenteEnPeriodo: number;
  rangoVigente: { horasMinimas: number; horasMaximas: number } | null;
  excepcionesAutorizadas: readonly string[];
}): EvaluacionAsignacion {
  const alertas: AlertaAsignacion[] = [];
  const horasAsignadas = input.horasComponente > 0 ? input.horasComponente : 0;

  if (!input.periodoHabilitado) {
    alertas.push({
      nivel: 'BLOQUEO',
      codigo: 'PERIODO',
      mensaje: 'El periodo no está habilitado para asignar carga.',
    });
  }
  if (!input.relacionValida || horasAsignadas <= 0) {
    alertas.push({
      nivel: 'BLOQUEO',
      codigo: 'RELACION',
      mensaje: 'La asignación exige un docente activo, una sección del periodo y un componente con horas de esa sección.',
    });
  }
  if (!input.seccionCompleta) {
    alertas.push({
      nivel: 'BLOQUEO',
      codigo: 'DEMANDA',
      mensaje: 'La sección está incompleta: faltan componentes u horas requeridas.',
    });
  }
  if (!input.demandaDocumentada) {
    alertas.push({
      nivel: 'BLOQUEO',
      codigo: 'DEMANDA',
      mensaje: 'La sección no tiene una demanda documentada con fuente.',
    });
  }
  if (input.bloques.length === 0) {
    alertas.push({
      nivel: 'BLOQUEO',
      codigo: 'RELACION',
      mensaje: 'Indique al menos un bloque horario. Sin él no se puede evaluar el solapamiento.',
    });
  }
  const bloquesInvalidos = input.bloques.some((bloque) => {
    const inicio = minutosDeHora(bloque.horaInicio);
    const fin = minutosDeHora(bloque.horaFin);
    return inicio == null || fin == null || fin <= inicio || bloque.diaSemana < 1 || bloque.diaSemana > 7;
  });
  if (bloquesInvalidos) {
    alertas.push({
      nivel: 'BLOQUEO',
      codigo: 'RELACION',
      mensaje: 'Hay un bloque horario con día u horas no válidos.',
    });
  }

  const crucePropio = input.bloques.some((bloque, indice) =>
    input.bloques.slice(indice + 1).some((otro) => bloquesSeCruzan(bloque, otro)),
  );
  const cruceAjeno = input.bloques.some((bloque) => input.bloquesDocente.some((otro) => bloquesSeCruzan(bloque, otro)));
  if (crucePropio || cruceAjeno) {
    alertas.push({
      nivel: 'BLOQUEO',
      codigo: 'SOLAPAMIENTO',
      mensaje: 'El bloque se cruza con otra carga activa del mismo docente. Sin excepción autorizada no se confirma.',
    });
  }

  if (input.franjasDocumentadas.length === 0) {
    alertas.push({
      nivel: 'BLOQUEO',
      codigo: 'DISPONIBILIDAD',
      mensaje: 'El docente no tiene disponibilidad documentada en el periodo. La ausencia de franjas no se interpreta como disponibilidad.',
    });
  } else if (
    input.bloques.some((bloque) => !input.franjasDocumentadas.some((franja) => bloqueContenido(bloque, franja)))
  ) {
    alertas.push({
      nivel: 'BLOQUEO',
      codigo: 'DISPONIBILIDAD',
      mensaje: 'El bloque queda fuera de las franjas documentadas del docente.',
    });
  }

  const perfilIncumplido = input.requisitosObligatorios.some((requisito) => !requisito.cumple || !requisito.vigente);
  if (perfilIncumplido) {
    alertas.push({
      nivel: 'BLOQUEO',
      codigo: 'PERFIL',
      mensaje: 'Falta una verificación vigente que acredite un requisito obligatorio de la asignatura.',
    });
  }

  if (!input.rangoVigente) {
    alertas.push({
      nivel: 'PENDIENTE',
      codigo: 'RANGO_PENDIENTE',
      mensaje: 'No hay un rango vigente para la dedicación. Esta alerta no autoriza ni bloquea la carga.',
    });
  } else {
    const total = input.horasDocenteEnPeriodo + horasAsignadas;
    if (total > input.rangoVigente.horasMaximas) {
      alertas.push({
        nivel: 'BLOQUEO',
        codigo: 'RANGO',
        mensaje: `La carga quedaría en ${total} horas, por encima del máximo vigente de ${input.rangoVigente.horasMaximas}.`,
      });
    } else if (total < input.rangoVigente.horasMinimas) {
      alertas.push({
        nivel: 'ADVERTENCIA',
        codigo: 'RANGO',
        mensaje: `La carga quedaría en ${total} horas, por debajo del mínimo vigente de ${input.rangoVigente.horasMinimas}. No equivale a una aprobación.`,
      });
    }
  }

  if (horasAsignadas > 0 && input.horasYaCubiertas >= horasAsignadas) {
    alertas.push({
      nivel: 'BLOQUEO',
      codigo: 'COBERTURA',
      mensaje: 'Esas horas requeridas ya están cubiertas. Una nueva asignación no debe contabilizarlas otra vez.',
    });
  }

  const puedeConfirmar = alertas.every(
    (alerta) => alerta.nivel !== 'BLOQUEO' || input.excepcionesAutorizadas.includes(alerta.codigo),
  );
  return { horasAsignadas, alertas, puedeConfirmar };
}
