import { Prisma } from '@prisma/client';
import { PrismaService } from '../../../shared/prisma/prisma.service';
import { ReglaNegocioError } from '../../../shared/filters/filtro-excepciones';
import { horasCubiertas } from '../../asignacion/domain/reglas-asignacion';
import { formatearHora } from '../../planificacion/domain/reglas-planificacion';
import { bloqueosSinExcepcion } from '../domain/reglas-propuesta';

export interface LineaInstantanea {
  idAsignacion: string;
  idComponente: string;
  idDocente: string;
  codigoDocente: string;
  docente: string;
  dedicacion: string;
  codigoAsignatura: string;
  asignatura: string;
  seccion: string;
  tipo: string;
  horasAsignadas: number;
  horasRequeridas: number;
  alertas: { nivel: string; codigo: string; mensaje: string }[];
  excepciones: { tipo: string; estado: string }[];
  bloques: { diaSemana: number; horaInicio: string; horaFin: string; aula: string | null }[];
}

export interface FilaCobertura {
  idComponente: string;
  codigoAsignatura: string;
  asignatura: string;
  seccion: string;
  tipo: string;
  horasRequeridas: number;
  horasCubiertas: number;
  docentes: string[];
}

export interface Instantanea {
  capturadaEn: string;
  idPeriodo: string;
  periodo: string;
  asignaciones: LineaInstantanea[];
  cobertura: FilaCobertura[];
  resumen: {
    horasRequeridas: number;
    horasCubiertas: number;
    horasAsignadas: number;
    seccionesCubiertas: number;
    seccionesSinCobertura: number;
    bloqueosSinExcepcion: number;
  };
}

function numero(valor: Prisma.Decimal | number | null | undefined): number {
  if (valor == null) {
    return 0;
  }
  return Number(valor);
}

export async function capturarInstantanea(prisma: PrismaService, idPeriodo: bigint): Promise<Instantanea> {
  const periodo = await prisma.periodoAcademico.findUnique({ where: { idPeriodo } });
  if (!periodo || (periodo.estado !== 'ACTIVO' && periodo.estado !== 'PLANIFICACION')) {
    throw new ReglaNegocioError('Solo se congela carga de un periodo en planificación o activo.');
  }
  const asignaciones = await prisma.asignacionCarga.findMany({
    where: { idPeriodo, estado: 'ACTIVA' },
    include: {
      docente: { include: { tipoDedicacion: true } },
      componente: true,
      seccion: { include: { asignatura: true } },
      bloques: true,
      validaciones: true,
      excepciones: true,
    },
    orderBy: { idAsignacion: 'asc' },
  });
  if (asignaciones.length === 0) {
    throw new ReglaNegocioError('No hay asignaciones activas para congelar en una propuesta.');
  }
  const componentes = await prisma.componenteSeccion.findMany({
    where: { estado: true, seccion: { idPeriodo, estado: { not: 'INACTIVA' } } },
    include: { seccion: { include: { asignatura: true } } },
    orderBy: { idComponente: 'asc' },
  });
  const porComponente = new Map<string, number[]>();
  const docentesPorComponente = new Map<string, string[]>();
  for (const fila of asignaciones) {
    const clave = fila.idComponente.toString();
    const horas = porComponente.get(clave) ?? [];
    horas.push(numero(fila.horasAsignadas));
    porComponente.set(clave, horas);
    const nombres = docentesPorComponente.get(clave) ?? [];
    nombres.push(`${fila.docente.apellidos}, ${fila.docente.nombres}`);
    docentesPorComponente.set(clave, nombres);
  }
  const cobertura: FilaCobertura[] = componentes.map((componente) => {
    const clave = componente.idComponente.toString();
    const requeridas = numero(componente.horasRequeridas);
    return {
      idComponente: clave,
      codigoAsignatura: componente.seccion.asignatura.codigo,
      asignatura: componente.seccion.asignatura.nombre,
      seccion: componente.seccion.codigo,
      tipo: componente.tipoComponente,
      horasRequeridas: requeridas,
      horasCubiertas: horasCubiertas(requeridas, porComponente.get(clave) ?? []),
      docentes: docentesPorComponente.get(clave) ?? [],
    };
  });
  const lineas: LineaInstantanea[] = asignaciones.map((fila) => ({
    idAsignacion: fila.idAsignacion.toString(),
    idComponente: fila.idComponente.toString(),
    idDocente: fila.idDocente.toString(),
    codigoDocente: fila.docente.codigoDocente,
    docente: `${fila.docente.apellidos}, ${fila.docente.nombres}`,
    dedicacion: fila.docente.tipoDedicacion.nombre,
    codigoAsignatura: fila.seccion.asignatura.codigo,
    asignatura: fila.seccion.asignatura.nombre,
    seccion: fila.seccion.codigo,
    tipo: fila.componente.tipoComponente,
    horasAsignadas: numero(fila.horasAsignadas),
    horasRequeridas: numero(fila.componente.horasRequeridas),
    alertas: fila.validaciones.map((alerta) => ({
      nivel: alerta.nivel,
      codigo: alerta.codigo,
      mensaje: alerta.mensaje,
    })),
    excepciones: fila.excepciones.map((excepcion) => ({
      tipo: excepcion.tipo,
      estado: excepcion.estado,
    })),
    bloques: fila.bloques.map((bloque) => ({
      diaSemana: bloque.diaSemana,
      horaInicio: formatearHora(bloque.horaInicio),
      horaFin: formatearHora(bloque.horaFin),
      aula: bloque.aula,
    })),
  }));
  const porSeccion = new Map<string, { requeridas: number; cubiertas: number }>();
  for (const fila of cobertura) {
    const clave = `${fila.codigoAsignatura}-${fila.seccion}`;
    const actual = porSeccion.get(clave) ?? { requeridas: 0, cubiertas: 0 };
    actual.requeridas += fila.horasRequeridas;
    actual.cubiertas += fila.horasCubiertas;
    porSeccion.set(clave, actual);
  }
  const secciones = [...porSeccion.values()];
  const bloqueos = lineas.reduce(
    (total, linea) => total + bloqueosSinExcepcion(linea.alertas, linea.excepciones).length,
    0,
  );
  return {
    capturadaEn: new Date().toISOString(),
    idPeriodo: idPeriodo.toString(),
    periodo: periodo.codigo,
    asignaciones: lineas,
    cobertura,
    resumen: {
      horasRequeridas: cobertura.reduce((total, fila) => total + fila.horasRequeridas, 0),
      horasCubiertas: cobertura.reduce((total, fila) => total + fila.horasCubiertas, 0),
      horasAsignadas: lineas.reduce((total, fila) => total + fila.horasAsignadas, 0),
      seccionesCubiertas: secciones.filter((fila) => fila.requeridas > 0 && fila.cubiertas >= fila.requeridas).length,
      seccionesSinCobertura: secciones.filter((fila) => fila.cubiertas === 0).length,
      bloqueosSinExcepcion: bloqueos,
    },
  };
}

export function leerInstantanea(valor: Prisma.JsonValue): Instantanea {
  return valor as unknown as Instantanea;
}
