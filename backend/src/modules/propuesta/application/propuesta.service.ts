import { BadRequestException, ConflictException, ForbiddenException, Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../../shared/prisma/prisma.service';
import { ReglaNegocioError } from '../../../shared/filters/filtro-excepciones';
import { metaPaginacion, saltar } from '../../../shared/http/paginacion';
import { AuditoriaService } from '../../auditoria/application/auditoria.service';
import { IdentidadAutenticada } from '../../seguridad/domain/identidad';
import { PERMISOS } from '../../seguridad/domain/permisos';
import { CrearPropuestaDto, DecidirVersionDto, RevisarVersionDto } from '../dto/propuesta.dto';
import {
  bloqueosSinExcepcion,
  destinoDecision,
  destinoRevision,
  puedeAbrirVersion,
  versionEditable,
} from '../domain/reglas-propuesta';
import { capturarInstantanea, Instantanea, leerInstantanea } from './instantanea';

function id(valor: string, etiqueta: string): bigint {
  if (!/^\d+$/.test(valor)) {
    throw new BadRequestException(`El identificador de ${etiqueta} no es válido.`);
  }
  return BigInt(valor);
}

@Injectable()
export class PropuestaService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditoria: AuditoriaService,
  ) {}

  async crear(dto: CrearPropuestaDto, actor: IdentidadAutenticada) {
    const idPeriodo = id(dto.idPeriodo, 'periodo');
    const instantanea = await capturarInstantanea(this.prisma, idPeriodo);
    const existentes = await this.prisma.propuestaCarga.count({ where: { idPeriodo } });
    const codigo = `PROP-${instantanea.periodo}-${String(existentes + 1).padStart(2, '0')}`;
    const creada = await this.prisma.propuestaCarga.create({
      data: {
        idPeriodo,
        codigo,
        titulo: dto.titulo.trim(),
        creadaPor: actor.idUsuario,
        versiones: {
          create: {
            numero: 1,
            estado: 'BORRADOR',
            responsableId: actor.idUsuario,
            instantanea: instantanea as unknown as Prisma.InputJsonValue,
          },
        },
      },
      include: { versiones: true },
    });
    await this.auditoria.registrar({
      idUsuario: actor.idUsuario,
      entidad: 'propuesta',
      referenciaId: creada.idPropuesta,
      accion: 'CREAR',
      detalle: { codigo, version: 1, horasCubiertas: instantanea.resumen.horasCubiertas },
    });
    return this.detalle(creada.idPropuesta.toString());
  }

  async listar(page: number, pageSize: number, filtros: { idPeriodo?: string; estado?: string }) {
    const where: Prisma.PropuestaCargaWhereInput = {
      ...(filtros.idPeriodo ? { idPeriodo: id(filtros.idPeriodo, 'periodo') } : {}),
      ...(filtros.estado ? { versiones: { some: { estado: filtros.estado } } } : {}),
    };
    const [total, filas] = await this.prisma.$transaction([
      this.prisma.propuestaCarga.count({ where }),
      this.prisma.propuestaCarga.findMany({
        where,
        orderBy: { creadaEn: 'desc' },
        skip: saltar(page, pageSize),
        take: pageSize,
        include: {
          periodo: true,
          versiones: { orderBy: { numero: 'asc' }, include: { revision: true, decision: true } },
        },
      }),
    ]);
    return {
      data: filas.map((fila) => this.resumen(fila)),
      meta: metaPaginacion(total, page, pageSize),
    };
  }

  async detalle(idPropuesta: string) {
    const fila = await this.prisma.propuestaCarga.findUnique({
      where: { idPropuesta: id(idPropuesta, 'propuesta') },
      include: {
        periodo: true,
        versiones: {
          orderBy: { numero: 'asc' },
          include: {
            revision: { include: { observaciones: { orderBy: { orden: 'asc' } }, revisor: true } },
            decision: { include: { aprobador: true } },
            responsable: true,
          },
        },
      },
    });
    if (!fila) {
      throw new BadRequestException('La propuesta no existe.');
    }
    return {
      ...this.resumen(fila),
      versiones: fila.versiones.map((version) => this.presentarVersion(version)),
    };
  }

  async actualizarInstantanea(idPropuesta: string, idVersion: string, actor: IdentidadAutenticada) {
    const version = await this.cargarVersion(idPropuesta, idVersion);
    if (!versionEditable(version.estado)) {
      throw new ReglaNegocioError('La versión ya fue enviada o decidida. No se edita; se conserva y, si corresponde, se abre otra.');
    }
    const instantanea = await capturarInstantanea(this.prisma, version.propuesta.idPeriodo);
    await this.prisma.versionPropuesta.update({
      where: { idVersion: version.idVersion },
      data: { instantanea: instantanea as unknown as Prisma.InputJsonValue },
    });
    await this.auditoria.registrar({
      idUsuario: actor.idUsuario,
      entidad: 'version_propuesta',
      referenciaId: version.idVersion,
      accion: 'ACTUALIZAR',
      detalle: { horasCubiertas: instantanea.resumen.horasCubiertas },
    });
    return this.detalle(idPropuesta);
  }

  async enviar(idPropuesta: string, idVersion: string, actor: IdentidadAutenticada) {
    const version = await this.cargarVersion(idPropuesta, idVersion);
    if (version.estado !== 'BORRADOR') {
      throw new ReglaNegocioError('Solo un borrador puede enviarse a revisión.');
    }
    const instantanea = leerInstantanea(version.instantanea);
    const bloqueos = instantanea.asignaciones.reduce(
      (total, linea) => total + bloqueosSinExcepcion(linea.alertas, linea.excepciones).length,
      0,
    );
    if (bloqueos > 0) {
      throw new ReglaNegocioError('Hay bloqueos sin excepción autorizada. La versión no se envía hasta resolverlos.');
    }
    const cambiada = await this.prisma.versionPropuesta.updateMany({
      where: { idVersion: version.idVersion, estado: 'BORRADOR' },
      data: { estado: 'EN_REVISION', enviadaEn: new Date(), enviadaPor: actor.idUsuario },
    });
    if (cambiada.count !== 1) {
      throw new ConflictException('La versión ya no estaba en borrador.');
    }
    await this.auditoria.registrar({
      idUsuario: actor.idUsuario,
      entidad: 'version_propuesta',
      referenciaId: version.idVersion,
      accion: 'ENVIAR',
      detalle: { numero: version.numero, codigo: version.propuesta.codigo },
    });
    return this.detalle(idPropuesta);
  }

  async revisar(idPropuesta: string, idVersion: string, dto: RevisarVersionDto, actor: IdentidadAutenticada) {
    await this.exigir(actor, PERMISOS.REVISIONES_REGISTRAR, id(idVersion, 'versión'), 'revision');
    const version = await this.cargarVersion(idPropuesta, idVersion);
    const destino = destinoRevision(version.estado, dto.dictamen);
    if (!destino) {
      throw new ReglaNegocioError('Solo se dictamina una versión que está en revisión.');
    }
    const textos = (dto.observaciones ?? []).map((texto) => texto.trim()).filter(Boolean);
    if (dto.dictamen === 'OBSERVADA' && textos.length === 0) {
      throw new ReglaNegocioError('Una devolución necesita al menos una observación.');
    }
    await this.prisma.$transaction(async (tx) => {
      const cambiada = await tx.versionPropuesta.updateMany({
        where: { idVersion: version.idVersion, estado: 'EN_REVISION' },
        data: { estado: destino },
      });
      if (cambiada.count !== 1) {
        throw new ConflictException('Esa versión ya fue dictaminada.');
      }
      await tx.revisionPropuesta.create({
        data: {
          idVersion: version.idVersion,
          dictamen: dto.dictamen,
          comentario: dto.comentario.trim(),
          revisadoPor: actor.idUsuario,
          observaciones: {
            create: textos.map((texto, orden) => ({ orden: orden + 1, texto })),
          },
        },
      });
    });
    await this.auditoria.registrar({
      idUsuario: actor.idUsuario,
      entidad: 'revision_propuesta',
      referenciaId: version.idVersion,
      accion: 'REVISAR',
      detalle: { dictamen: dto.dictamen, numero: version.numero },
    });
    return this.detalle(idPropuesta);
  }

  async nuevaVersion(idPropuesta: string, actor: IdentidadAutenticada) {
    const propuesta = await this.prisma.propuestaCarga.findUnique({
      where: { idPropuesta: id(idPropuesta, 'propuesta') },
      include: { versiones: { orderBy: { numero: 'desc' }, take: 1 } },
    });
    if (!propuesta || propuesta.versiones.length === 0) {
      throw new BadRequestException('La propuesta no existe.');
    }
    const ultima = propuesta.versiones[0];
    if (!puedeAbrirVersion(ultima.estado)) {
      throw new ReglaNegocioError('Solo se abre una versión nueva cuando la anterior fue observada o rechazada. La anterior permanece.');
    }
    const instantanea = await capturarInstantanea(this.prisma, propuesta.idPeriodo);
    const creada = await this.prisma.versionPropuesta.create({
      data: {
        idPropuesta: propuesta.idPropuesta,
        numero: ultima.numero + 1,
        estado: 'BORRADOR',
        responsableId: actor.idUsuario,
        instantanea: instantanea as unknown as Prisma.InputJsonValue,
      },
    });
    await this.auditoria.registrar({
      idUsuario: actor.idUsuario,
      entidad: 'version_propuesta',
      referenciaId: creada.idVersion,
      accion: 'CREAR',
      detalle: { numero: creada.numero, anterior: ultima.numero, estadoAnterior: ultima.estado },
    });
    return this.detalle(idPropuesta);
  }

  async decidir(idPropuesta: string, idVersion: string, dto: DecidirVersionDto, actor: IdentidadAutenticada) {
    const referencia = id(idVersion, 'versión');
    await this.exigir(actor, PERMISOS.DECISIONES_REGISTRAR, referencia, 'decision');
    const version = await this.cargarVersion(idPropuesta, idVersion);
    if (version.revision?.dictamen !== 'CONFORME') {
      throw new ReglaNegocioError('No se decide una versión sin revisión conforme documentada.');
    }
    const destino = destinoDecision(version.estado, dto.resultado);
    if (!destino) {
      throw new ReglaNegocioError('Solo se aprueba o rechaza la versión exacta que quedó revisada.');
    }
    try {
      await this.prisma.$transaction(async (tx) => {
        const cambiada = await tx.versionPropuesta.updateMany({
          where: { idVersion: version.idVersion, estado: 'REVISADA' },
          data: { estado: destino },
        });
        if (cambiada.count !== 1) {
          throw new ConflictException('Esa versión ya tiene una decisión.');
        }
        await tx.decisionPropuesta.create({
          data: {
            idVersion: version.idVersion,
            resultado: dto.resultado,
            motivo: dto.motivo.trim(),
            decididoPor: actor.idUsuario,
          },
        });
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('Esa versión ya tiene una decisión.');
      }
      throw error;
    }
    await this.auditoria.registrar({
      idUsuario: actor.idUsuario,
      entidad: 'decision_propuesta',
      referenciaId: version.idVersion,
      accion: 'DECIDIR',
      detalle: { resultado: dto.resultado, numero: version.numero },
    });
    return this.detalle(idPropuesta);
  }

  private async exigir(actor: IdentidadAutenticada, permiso: string, referencia: bigint, operacion: string) {
    if (actor.permisos.includes(permiso)) {
      return;
    }
    await this.auditoria.registrar({
      idUsuario: actor.idUsuario,
      entidad: operacion,
      referenciaId: referencia,
      accion: 'DENEGADO',
      detalle: { permiso },
    });
    throw new ForbiddenException('No tiene permiso para esta operación.');
  }

  private cargarVersion(idPropuesta: string, idVersion: string) {
    return this.prisma.versionPropuesta
      .findFirst({
        where: {
          idVersion: id(idVersion, 'versión'),
          idPropuesta: id(idPropuesta, 'propuesta'),
        },
        include: {
          propuesta: true,
          revision: true,
        },
      })
      .then((version) => {
        if (!version) {
          throw new BadRequestException('La versión no pertenece a esa propuesta.');
        }
        return version;
      });
  }

  private resumen(fila: {
    idPropuesta: bigint;
    codigo: string;
    titulo: string;
    periodo: { codigo: string; idPeriodo: bigint };
    versiones: { numero: number; estado: string; idVersion: bigint; instantanea: Prisma.JsonValue }[];
  }) {
    const ultima = fila.versiones[fila.versiones.length - 1];
    const congelada = ultima ? leerInstantanea(ultima.instantanea) : null;
    return {
      idPropuesta: fila.idPropuesta.toString(),
      codigo: fila.codigo,
      titulo: fila.titulo,
      idPeriodo: fila.periodo.idPeriodo.toString(),
      periodo: fila.periodo.codigo,
      estadoActual: ultima?.estado ?? 'BORRADOR',
      versiones: fila.versiones.map((version) => ({
        idVersion: version.idVersion.toString(),
        numero: version.numero,
        estado: version.estado,
        resumen: leerInstantanea(version.instantanea).resumen,
      })),
      horasCubiertas: congelada?.resumen.horasCubiertas ?? 0,
    };
  }

  private presentarVersion(version: {
    idVersion: bigint;
    numero: number;
    estado: string;
    creadaEn: Date;
    enviadaEn: Date | null;
    instantanea: Prisma.JsonValue;
    responsable: { nombres: string; apellidos: string };
    revision: {
      dictamen: string;
      comentario: string;
      revisadoEn: Date;
      revisor: { nombres: string; apellidos: string };
      observaciones: { orden: number; texto: string }[];
    } | null;
    decision: {
      resultado: string;
      motivo: string;
      decididoEn: Date;
      aprobador: { nombres: string; apellidos: string };
    } | null;
  }) {
    const instantanea: Instantanea = leerInstantanea(version.instantanea);
    return {
      idVersion: version.idVersion.toString(),
      numero: version.numero,
      estado: version.estado,
      creadaEn: version.creadaEn.toISOString(),
      enviadaEn: version.enviadaEn?.toISOString() ?? null,
      responsable: `${version.responsable.apellidos}, ${version.responsable.nombres}`,
      resumen: instantanea.resumen,
      asignaciones: instantanea.asignaciones,
      cobertura: instantanea.cobertura,
      revision: version.revision
        ? {
            dictamen: version.revision.dictamen,
            comentario: version.revision.comentario,
            revisadoEn: version.revision.revisadoEn.toISOString(),
            revisor: `${version.revision.revisor.apellidos}, ${version.revision.revisor.nombres}`,
            observaciones: version.revision.observaciones.map((item) => item.texto),
          }
        : null,
      decision: version.decision
        ? {
            resultado: version.decision.resultado,
            motivo: version.decision.motivo,
            decididoEn: version.decision.decididoEn.toISOString(),
            decididoPor: `${version.decision.aprobador.apellidos}, ${version.decision.aprobador.nombres}`,
          }
        : null,
    };
  }
}
