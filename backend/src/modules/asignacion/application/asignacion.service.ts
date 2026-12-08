import { BadRequestException, ConflictException, ForbiddenException, Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../../shared/prisma/prisma.service';
import { ReglaNegocioError } from '../../../shared/filters/filtro-excepciones';
import { metaPaginacion, saltar } from '../../../shared/http/paginacion';
import { AuditoriaService } from '../../auditoria/application/auditoria.service';
import { formatearFecha } from '../../catalogos/domain/reglas-catalogo';
import { IdentidadAutenticada } from '../../seguridad/domain/identidad';
import { PERMISOS } from '../../seguridad/domain/permisos';
import { componentesCompletos, formatearHora, horaUtc } from '../../planificacion/domain/reglas-planificacion';
import { CrearAsignacionDto } from '../dto/asignacion.dto';
import { evaluarAsignacion, EvaluacionAsignacion, horasCubiertas } from '../domain/reglas-asignacion';

function id(valor: string, etiqueta: string): bigint {
  if (!/^\d+$/.test(valor)) {
    throw new BadRequestException(`El identificador de ${etiqueta} no es válido.`);
  }
  return BigInt(valor);
}

function numero(valor: Prisma.Decimal | number | null | undefined): number {
  return valor == null ? 0 : Number(valor);
}

function hoyUtc(): string {
  return new Date().toISOString().slice(0, 10);
}

@Injectable()
export class AsignacionService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditoria: AuditoriaService,
  ) {}

  async evaluar(dto: CrearAsignacionDto, excepcionesAutorizadas: readonly string[]) {
    const evaluacion = await this.calcular(dto, excepcionesAutorizadas);
    return {
      horasAsignadas: evaluacion.horasAsignadas,
      puedeConfirmar: evaluacion.puedeConfirmar,
      alertas: evaluacion.alertas,
      cobertura: evaluacion.cobertura,
    };
  }

  async crear(dto: CrearAsignacionDto, actor: IdentidadAutenticada) {
    const excepciones = this.excepcionesDelActor(dto, actor);
    const evaluacion = await this.calcular(dto, excepciones);
    if (!evaluacion.puedeConfirmar) {
      const bloqueos = evaluacion.alertas.filter((alerta) => alerta.nivel === 'BLOQUEO').map((alerta) => alerta.mensaje);
      throw new ReglaNegocioError(bloqueos.join(' '));
    }

    const idComponente = id(dto.idComponente, 'componente');
    const idDocente = id(dto.idDocente, 'docente');
    const idSeccion = id(dto.idSeccion, 'sección');
    try {
      const creada = await this.prisma.$transaction(async (tx) => {
        const duplicada = await tx.asignacionCarga.findFirst({
          where: { idComponente, idDocente, estado: 'ACTIVA' },
        });
        if (duplicada) {
          throw new ConflictException('Ya existe una asignación activa de ese docente en el componente.');
        }
        const cubiertas = await tx.asignacionCarga.aggregate({
          where: { idComponente, estado: 'ACTIVA' },
          _sum: { horasAsignadas: true },
        });
        if (numero(cubiertas._sum.horasAsignadas) >= evaluacion.horasAsignadas && !excepciones.includes('COBERTURA')) {
          throw new ReglaNegocioError('Esas horas requeridas ya están cubiertas. Una nueva asignación no debe contabilizarlas otra vez.');
        }
        const asignacion = await tx.asignacionCarga.create({
          data: {
            idPeriodo: evaluacion.idPeriodo,
            idSeccion,
            idComponente,
            idDocente,
            horasAsignadas: evaluacion.horasAsignadas,
            observacion: dto.observacion?.trim() || null,
            estado: 'ACTIVA',
            creadaPor: actor.idUsuario,
            bloques: {
              create: dto.bloques.map((bloque) => ({
                diaSemana: bloque.diaSemana,
                horaInicio: horaUtc(bloque.horaInicio),
                horaFin: horaUtc(bloque.horaFin),
                aula: bloque.aula?.trim() || null,
              })),
            },
            validaciones: {
              create: evaluacion.alertas.map((alerta) => ({
                nivel: alerta.nivel,
                codigo: alerta.codigo,
                mensaje: alerta.mensaje,
              })),
            },
            excepciones: {
              create: (dto.excepciones ?? [])
                .filter((excepcion) => excepciones.includes(excepcion.tipo))
                .map((excepcion) => ({
                  tipo: excepcion.tipo,
                  motivo: excepcion.motivo.trim(),
                  autorizadoPor: actor.idUsuario,
                  estado: 'AUTORIZADA',
                })),
            },
          },
        });
        return asignacion;
      });
      await this.auditoria.registrar({
        idUsuario: actor.idUsuario,
        entidad: 'asignacion',
        referenciaId: creada.idAsignacion,
        accion: 'CREAR',
        detalle: {
          horasAsignadas: evaluacion.horasAsignadas,
          alertas: evaluacion.alertas.map((alerta) => alerta.codigo),
        },
      });
      return {
        idAsignacion: creada.idAsignacion.toString(),
        horasAsignadas: evaluacion.horasAsignadas,
        alertas: evaluacion.alertas,
        puedeConfirmar: true,
      };
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('Ya existe una asignación activa de ese docente en el componente.');
      }
      throw error;
    }
  }

  async listar(
    identidad: IdentidadAutenticada,
    page: number,
    pageSize: number,
    filtros: { idPeriodo?: string; idDocente?: string; idSeccion?: string },
  ) {
    const idDocente = await this.resolverDocente(identidad, filtros.idDocente);
    const where: Prisma.AsignacionCargaWhereInput = {
      estado: 'ACTIVA',
      ...(filtros.idPeriodo ? { idPeriodo: id(filtros.idPeriodo, 'periodo') } : {}),
      ...(idDocente ? { idDocente } : {}),
      ...(filtros.idSeccion ? { idSeccion: id(filtros.idSeccion, 'sección') } : {}),
    };
    const [total, filas] = await this.prisma.$transaction([
      this.prisma.asignacionCarga.count({ where }),
      this.prisma.asignacionCarga.findMany({
        where,
        orderBy: { creadaEn: 'desc' },
        skip: saltar(page, pageSize),
        take: pageSize,
        include: {
          docente: true,
          componente: true,
          seccion: { include: { asignatura: true, periodo: true } },
          bloques: true,
          validaciones: true,
          excepciones: true,
        },
      }),
    ]);
    return {
      data: filas.map((fila) => this.presentar(fila)),
      meta: metaPaginacion(total, page, pageSize),
    };
  }

  async desactivar(idAsignacion: bigint, actorId: bigint) {
    const actual = await this.prisma.asignacionCarga.findUnique({ where: { idAsignacion } });
    if (!actual) {
      throw new BadRequestException('La asignación no existe.');
    }
    await this.prisma.asignacionCarga.update({
      where: { idAsignacion },
      data: { estado: 'INACTIVA' },
    });
    await this.auditoria.registrar({
      idUsuario: actorId,
      entidad: 'asignacion',
      referenciaId: idAsignacion,
      accion: 'DESACTIVAR',
    });
    return { idAsignacion: idAsignacion.toString(), estado: 'INACTIVA' };
  }

  async cobertura(idPeriodo: string) {
    const periodo = id(idPeriodo, 'periodo');
    const componentes = await this.prisma.componenteSeccion.findMany({
      where: { estado: true, seccion: { idPeriodo: periodo, estado: { not: 'INACTIVA' } } },
      include: {
        seccion: { include: { asignatura: true, demandas: true, componentes: true } },
        asignaciones: { where: { estado: 'ACTIVA' }, include: { docente: true } },
      },
      orderBy: [{ seccion: { asignatura: { codigo: 'asc' } } }, { seccion: { codigo: 'asc' } }, { tipoComponente: 'asc' }],
    });
    const data = componentes.map((componente) => {
      const requeridas = numero(componente.horasRequeridas);
      const asignadas = componente.asignaciones.map((fila) => numero(fila.horasAsignadas));
      const cubiertas = horasCubiertas(requeridas, asignadas);
      return {
        idComponente: componente.idComponente.toString(),
        idSeccion: componente.idSeccion.toString(),
        codigoAsignatura: componente.seccion.asignatura.codigo,
        asignatura: componente.seccion.asignatura.nombre,
        seccion: componente.seccion.codigo,
        tipo: componente.tipoComponente,
        horasRequeridas: requeridas,
        horasCubiertas: cubiertas,
        porcentaje: requeridas > 0 ? Math.round((cubiertas / requeridas) * 1000) / 10 : null,
        demandaDocumentada: componente.seccion.demandas.some(
          (demanda) => demanda.estado === 'DOCUMENTADA' && demanda.idFuente != null,
        ),
        seccionCompleta: componentesCompletos({
          horasTeoricas: numero(componente.seccion.asignatura.horasTeoricas),
          horasPracticas: numero(componente.seccion.asignatura.horasPracticas),
          componentes: componente.seccion.componentes.map((item) => ({
            tipo: item.tipoComponente,
            horas: numero(item.horasRequeridas),
            activo: item.estado,
          })),
        }),
        docentes: componente.asignaciones.map((fila) => `${fila.docente.apellidos}, ${fila.docente.nombres}`),
      };
    });
    const porSeccion = new Map<string, { requeridas: number; cubiertas: number }>();
    for (const fila of data) {
      const actual = porSeccion.get(fila.idSeccion) ?? { requeridas: 0, cubiertas: 0 };
      actual.requeridas += fila.horasRequeridas;
      actual.cubiertas += fila.horasCubiertas;
      porSeccion.set(fila.idSeccion, actual);
    }
    const secciones = [...porSeccion.values()];
    return {
      data,
      resumen: {
        horasRequeridas: data.reduce((total, fila) => total + fila.horasRequeridas, 0),
        horasCubiertas: data.reduce((total, fila) => total + fila.horasCubiertas, 0),
        seccionesCubiertas: secciones.filter((fila) => fila.requeridas > 0 && fila.cubiertas >= fila.requeridas).length,
        seccionesParciales: secciones.filter((fila) => fila.cubiertas > 0 && fila.cubiertas < fila.requeridas).length,
        seccionesSinCobertura: secciones.filter((fila) => fila.cubiertas === 0).length,
      },
    };
  }

  private excepcionesDelActor(dto: CrearAsignacionDto, actor: IdentidadAutenticada): string[] {
    if (!dto.excepciones?.length) {
      return [];
    }
    if (!actor.permisos.includes(PERMISOS.ASIGNACIONES_EXCEPTUAR)) {
      throw new ForbiddenException('Solo un perfil autorizado puede justificar una excepción.');
    }
    return dto.excepciones.map((excepcion) => excepcion.tipo);
  }

  private async calcular(dto: CrearAsignacionDto, excepcionesAutorizadas: readonly string[]) {
    const idSeccion = id(dto.idSeccion, 'sección');
    const idComponente = id(dto.idComponente, 'componente');
    const idDocente = id(dto.idDocente, 'docente');
    const componente = await this.prisma.componenteSeccion.findUnique({
      where: { idComponente },
      include: {
        seccion: {
          include: {
            periodo: true,
            asignatura: true,
            componentes: true,
            demandas: true,
          },
        },
        asignaciones: { where: { estado: 'ACTIVA' } },
      },
    });
    const docente = componente
      ? await this.prisma.docente.findUnique({
          where: { idDocente },
          include: {
            disponibilidades: { where: { idPeriodo: componente.seccion.idPeriodo, estado: true }, include: { fuente: true } },
            perfiles: { include: { requisito: true } },
            asignaciones: {
              where: { idPeriodo: componente.seccion.idPeriodo, estado: 'ACTIVA' },
              include: { bloques: true },
            },
          },
        })
      : null;
    const relacionValida = Boolean(
      componente &&
        docente &&
        docente.estado &&
        componente.estado &&
        componente.idSeccion === idSeccion &&
        componente.seccion.estado !== 'INACTIVA',
    );
    const periodo = componente?.seccion.periodo;
    const horasComponente = componente && componente.estado ? numero(componente.horasRequeridas) : 0;
    const horasYaCubiertas = componente
      ? componente.asignaciones.reduce((total, fila) => total + numero(fila.horasAsignadas), 0)
      : 0;
    const componentes = (componente?.seccion.componentes ?? []).map((item) => ({
      tipo: item.tipoComponente,
      horas: numero(item.horasRequeridas),
      activo: item.estado,
    }));
    const franjasDocumentadas = (docente?.disponibilidades ?? [])
      .filter((franja) => franja.idFuente != null)
      .map((franja) => ({
        diaSemana: franja.diaSemana,
        horaInicio: formatearHora(franja.horaInicio),
        horaFin: formatearHora(franja.horaFin),
      }));
    const bloquesDocente = (docente?.asignaciones ?? []).flatMap((asignacion) =>
      asignacion.bloques.map((bloque) => ({
        diaSemana: bloque.diaSemana,
        horaInicio: formatearHora(bloque.horaInicio),
        horaFin: formatearHora(bloque.horaFin),
      })),
    );
    const obligatorios = componente
      ? await this.prisma.requisitoPerfil.findMany({
          where: { idAsignatura: componente.seccion.idAsignatura, esObligatorio: true, estado: true },
        })
      : [];
    const hoy = hoyUtc();
    const requisitosObligatorios = obligatorios.map((requisito) => {
      const perfil = docente?.perfiles.find((item) => item.idRequisito === requisito.idRequisito);
      const vigente = perfil != null && (perfil.vigenteHasta == null || formatearFecha(perfil.vigenteHasta) >= hoy);
      return { cumple: Boolean(perfil?.cumple), vigente };
    });
    const regla = docente && periodo
      ? await this.prisma.reglaCargaLectiva.findFirst({
          where: {
            idPeriodo: periodo.idPeriodo,
            idTipoDedicacion: docente.idTipoDedicacion,
            estado: 'VIGENTE',
            fechaInicioVigencia: { lte: new Date(`${hoy}T00:00:00.000Z`) },
            OR: [{ fechaFinVigencia: null }, { fechaFinVigencia: { gte: new Date(`${hoy}T00:00:00.000Z`) } }],
          },
        })
      : null;
    const horasDocenteEnPeriodo = (docente?.asignaciones ?? []).reduce(
      (total, fila) => total + numero(fila.horasAsignadas),
      0,
    );
    const evaluacion: EvaluacionAsignacion = evaluarAsignacion({
      periodoHabilitado: periodo?.estado === 'ACTIVO' || periodo?.estado === 'PLANIFICACION',
      relacionValida,
      horasComponente,
      horasYaCubiertas,
      demandaDocumentada: Boolean(
        componente?.seccion.demandas.some((demanda) => demanda.estado === 'DOCUMENTADA' && demanda.idFuente != null),
      ),
      seccionCompleta: componentesCompletos({
        horasTeoricas: numero(componente?.seccion.asignatura.horasTeoricas),
        horasPracticas: numero(componente?.seccion.asignatura.horasPracticas),
        componentes,
      }),
      bloques: dto.bloques,
      bloquesDocente,
      franjasDocumentadas,
      requisitosObligatorios,
      horasDocenteEnPeriodo,
      rangoVigente:
        regla && regla.horasMinimas != null && regla.horasMaximas != null
          ? { horasMinimas: numero(regla.horasMinimas), horasMaximas: numero(regla.horasMaximas) }
          : null,
      excepcionesAutorizadas,
    });
    const proyectadas = horasCubiertas(horasComponente, [horasYaCubiertas, evaluacion.horasAsignadas]);
    return {
      ...evaluacion,
      idPeriodo: periodo?.idPeriodo ?? 0n,
      cobertura: {
        horasRequeridas: horasComponente,
        horasCubiertas: horasYaCubiertas,
        horasCubiertasSiConfirma: proyectadas,
      },
    };
  }

  private presentar(fila: {
    idAsignacion: bigint;
    horasAsignadas: Prisma.Decimal;
    observacion: string | null;
    estado: string;
    docente: { idDocente: bigint; nombres: string; apellidos: string; codigoDocente: string };
    componente: { idComponente: bigint; tipoComponente: string };
    seccion: { idSeccion: bigint; codigo: string; asignatura: { codigo: string; nombre: string }; periodo: { codigo: string } };
    bloques: { diaSemana: number; horaInicio: Date; horaFin: Date; aula: string | null }[];
    validaciones: { nivel: string; codigo: string; mensaje: string }[];
    excepciones: { tipo: string; motivo: string; estado: string }[];
  }) {
    return {
      idAsignacion: fila.idAsignacion.toString(),
      idDocente: fila.docente.idDocente.toString(),
      docente: `${fila.docente.apellidos}, ${fila.docente.nombres}`,
      codigoDocente: fila.docente.codigoDocente,
      idSeccion: fila.seccion.idSeccion.toString(),
      idComponente: fila.componente.idComponente.toString(),
      asignatura: fila.seccion.asignatura.nombre,
      codigoAsignatura: fila.seccion.asignatura.codigo,
      seccion: fila.seccion.codigo,
      periodo: fila.seccion.periodo.codigo,
      tipo: fila.componente.tipoComponente,
      horasAsignadas: numero(fila.horasAsignadas),
      observacion: fila.observacion,
      estado: fila.estado,
      bloques: fila.bloques.map((bloque) => ({
        diaSemana: bloque.diaSemana,
        horaInicio: formatearHora(bloque.horaInicio),
        horaFin: formatearHora(bloque.horaFin),
        aula: bloque.aula,
      })),
      alertas: fila.validaciones.map((alerta) => ({
        nivel: alerta.nivel,
        codigo: alerta.codigo,
        mensaje: alerta.mensaje,
      })),
      excepciones: fila.excepciones.map((excepcion) => ({
        tipo: excepcion.tipo,
        motivo: excepcion.motivo,
        estado: excepcion.estado,
      })),
    };
  }

  private async resolverDocente(identidad: IdentidadAutenticada, solicitado?: string): Promise<bigint | undefined> {
    const veTodos = identidad.permisos.includes(PERMISOS.ASIGNACIONES_LEER);
    if (veTodos) {
      return solicitado ? id(solicitado, 'docente') : undefined;
    }
    const propio = await this.prisma.docente.findUnique({ where: { idUsuario: identidad.idUsuario } });
    if (!propio) {
      throw new ReglaNegocioError('Su cuenta no tiene una ficha docente vinculada.');
    }
    if (solicitado && id(solicitado, 'docente') !== propio.idDocente) {
      throw new ForbiddenException('Solo puede consultar sus propias asignaciones.');
    }
    return propio.idDocente;
  }
}
