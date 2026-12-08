export const ESTADOS_VERSION = ['BORRADOR', 'EN_REVISION', 'OBSERVADA', 'REVISADA', 'APROBADA', 'RECHAZADA'] as const;
export type EstadoVersion = (typeof ESTADOS_VERSION)[number];

export const DICTAMENES = ['CONFORME', 'OBSERVADA'] as const;
export type Dictamen = (typeof DICTAMENES)[number];

export const RESULTADOS_DECISION = ['APROBADA', 'RECHAZADA'] as const;
export type ResultadoDecision = (typeof RESULTADOS_DECISION)[number];

export interface AlertaCongelada {
  nivel: string;
  codigo: string;
}

export interface ExcepcionCongelada {
  tipo: string;
  estado: string;
}

export interface Indicador {
  codigo: string;
  numerador: number;
  denominador: number;
  valor: number | null;
  etiqueta: string;
  motivo: string | null;
}

export function destinoRevision(estado: string, dictamen: Dictamen): EstadoVersion | null {
  if (estado !== 'EN_REVISION') {
    return null;
  }
  return dictamen === 'CONFORME' ? 'REVISADA' : 'OBSERVADA';
}

export function destinoDecision(estado: string, resultado: ResultadoDecision): EstadoVersion | null {
  if (estado !== 'REVISADA') {
    return null;
  }
  return resultado;
}

export function puedeAbrirVersion(estadoUltima: string): boolean {
  return estadoUltima === 'OBSERVADA' || estadoUltima === 'RECHAZADA';
}

export function versionEditable(estado: string): boolean {
  return estado === 'BORRADOR';
}

export function bloqueosSinExcepcion(alertas: readonly AlertaCongelada[], excepciones: readonly ExcepcionCongelada[]): AlertaCongelada[] {
  const autorizadas = new Set(
    excepciones.filter((excepcion) => excepcion.estado === 'AUTORIZADA').map((excepcion) => excepcion.tipo),
  );
  return alertas.filter((alerta) => alerta.nivel === 'BLOQUEO' && !autorizadas.has(alerta.codigo));
}

export function indicador(codigo: string, numerador: number, denominador: number, motivoCero: string): Indicador {
  if (denominador <= 0) {
    return {
      codigo,
      numerador,
      denominador,
      valor: null,
      etiqueta: 'N/A',
      motivo: motivoCero,
    };
  }
  const valor = Math.round((numerador / denominador) * 1000) / 1000;
  return { codigo, numerador, denominador, valor, etiqueta: String(valor), motivo: null };
}
