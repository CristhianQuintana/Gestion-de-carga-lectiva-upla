import { BadRequestException, Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../../shared/prisma/prisma.service';
import { ReglaNegocioError } from '../../../shared/filters/filtro-excepciones';
import { metaPaginacion, saltar } from '../../../shared/http/paginacion';
import { AuditoriaService } from '../../auditoria/application/auditoria.service';
import { normalizarCorreo } from '../../seguridad/domain/credenciales';
import {
  fechaUtc,
  formatearFecha,
  normalizarCodigo,
  validarComponente,
  validarEstadoSeccion,
  validarHorasNoNegativas,
  validarPeriodo,
} from '../domain/reglas-catalogo';
import {
  CrearAsignaturaDto,
  CrearCicloDto,
  CrearComponenteDto,
  CrearDocenteDto,
  CrearPeriodoDto,
  CrearSeccionDto,
  EditarAsignaturaDto,
  EditarCicloDto,
  EditarComponenteDto,
  EditarDocenteDto,
  EditarPeriodoDto,
  EditarSeccionDto,
} from '../dto/catalogo.dto';

function id(valor: string, etiqueta: string): bigint {
  if (!/^\d+$/.test(valor)) {
    throw new BadRequestException(`El identificador de ${etiqueta} no es válido.`);
  }
  return BigInt(valor);
}

function numero(valor: Prisma.Decimal | null | undefined): number | null {
  if (valor == null) {
    return null;
  }
  return Number(valor);
}

@Injectable()
export class CatalogosService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditoria: AuditoriaService,
  ) {}

  async listarPeriodos(page: number, pageSize: number, q?: string) {
    const where = q
      ? {
          OR: [
            { codigo: { contains: q, mode: 'insensitive' as const } },
            { nombre: { contains: q, mode: 'insensitive' as const } },
          ],
        }
      : {};
    const [total, filas] = await this.prisma.$transaction([
      this.prisma.periodoAcademico.count({ where }),
      this.prisma.periodoAcademico.findMany({
        where,
        orderBy: { fechaInicio: 'desc' },
        skip: saltar(page, pageSize),
        take: pageSize,
        include: { _count: { select: { secciones: true } } },
      }),
    ]);
    return {
      data: filas.map((fila) => ({
        idPeriodo: fila.idPeriodo.toString(),
        codigo: fila.codigo,
        nombre: fila.nombre,
        fechaInicio: formatearFecha(fila.fechaInicio),
        fechaFin: formatearFecha(fila.fechaFin),
        estado: fila.estado,
        secciones: fila._count.secciones,
      })),
      meta: metaPaginacion(total, page, pageSize),
    };
  }

  async crearPeriodo(dto: CrearPeriodoDto, actorId: bigint) {
    const regla = validarPeriodo(dto);
    if (!regla.ok) {
      throw new ReglaNegocioError(regla.mensaje);
    }
    const creado = await this.prisma.periodoAcademico.create({
      data: {
        codigo: normalizarCodigo(dto.codigo),
        nombre: dto.nombre.trim(),
        fechaInicio: fechaUtc(dto.fechaInicio),
        fechaFin: fechaUtc(dto.fechaFin),
        estado: dto.estado,
      },
    });
    await this.auditoria.registrar({
      idUsuario: actorId,
      entidad: 'periodo',
      referenciaId: creado.idPeriodo,
      accion: 'CREAR',
      detalle: { codigo: creado.codigo },
    });
    return { idPeriodo: creado.idPeriodo.toString() };
  }

  async editarPeriodo(idPeriodo: bigint, dto: EditarPeriodoDto, actorId: bigint) {
    const actual = await this.prisma.periodoAcademico.findUnique({ where: { idPeriodo } });
    if (!actual) {
      throw new BadRequestException('El periodo no existe.');
    }
    const fechaInicio = dto.fechaInicio ?? formatearFecha(actual.fechaInicio);
    const fechaFin = dto.fechaFin ?? formatearFecha(actual.fechaFin);
    const estado = dto.estado ?? actual.estado;
    const regla = validarPeriodo({ fechaInicio, fechaFin, estado });
    if (!regla.ok) {
      throw new ReglaNegocioError(regla.mensaje);
    }
    await this.prisma.periodoAcademico.update({
      where: { idPeriodo },
      data: {
        nombre: dto.nombre?.trim(),
        fechaInicio: dto.fechaInicio ? fechaUtc(dto.fechaInicio) : undefined,
        fechaFin: dto.fechaFin ? fechaUtc(dto.fechaFin) : undefined,
        estado: dto.estado,
      },
    });
    await this.auditoria.registrar({
      idUsuario: actorId,
      entidad: 'periodo',
      referenciaId: idPeriodo,
      accion: 'EDITAR',
    });
    return { ok: true };
  }

  async listarCiclos(page: number, pageSize: number, q?: string) {
    const where = q ? { nombre: { contains: q, mode: 'insensitive' as const } } : {};
    const [total, filas] = await this.prisma.$transaction([
      this.prisma.cicloAcademico.count({ where }),
      this.prisma.cicloAcademico.findMany({
        where,
        orderBy: { idCiclo: 'asc' },
        skip: saltar(page, pageSize),
        take: pageSize,
        include: { _count: { select: { asignaturas: true } } },
      }),
    ]);
    return {
      data: filas.map((fila) => ({
        idCiclo: fila.idCiclo.toString(),
        nombre: fila.nombre,
        descripcion: fila.descripcion,
        estado: fila.estado,
        asignaturas: fila._count.asignaturas,
      })),
      meta: metaPaginacion(total, page, pageSize),
    };
  }

  async crearCiclo(dto: CrearCicloDto, actorId: bigint) {
    const creado = await this.prisma.cicloAcademico.create({
      data: { nombre: dto.nombre.trim(), descripcion: dto.descripcion?.trim() },
    });
    await this.auditoria.registrar({
      idUsuario: actorId,
      entidad: 'ciclo',
      referenciaId: creado.idCiclo,
      accion: 'CREAR',
    });
    return { idCiclo: creado.idCiclo.toString() };
  }

  async editarCiclo(idCiclo: bigint, dto: EditarCicloDto, actorId: bigint) {
    await this.exigir(this.prisma.cicloAcademico.findUnique({ where: { idCiclo } }), 'ciclo');
    await this.prisma.cicloAcademico.update({
      where: { idCiclo },
      data: {
        nombre: dto.nombre?.trim(),
        descripcion: dto.descripcion?.trim(),
        estado: dto.estado,
      },
    });
    await this.auditoria.registrar({
      idUsuario: actorId,
      entidad: 'ciclo',
      referenciaId: idCiclo,
      accion: 'EDITAR',
    });
    return { ok: true };
  }

  async listarAsignaturas(page: number, pageSize: number, q?: string, idCiclo?: string) {
    const where: Prisma.AsignaturaWhereInput = {
      ...(idCiclo ? { idCiclo: id(idCiclo, 'ciclo') } : {}),
      ...(q
        ? {
            OR: [
              { codigo: { contains: q, mode: 'insensitive' } },
              { nombre: { contains: q, mode: 'insensitive' } },
            ],
          }
        : {}),
    };
    const [total, filas] = await this.prisma.$transaction([
      this.prisma.asignatura.count({ where }),
      this.prisma.asignatura.findMany({
        where,
        orderBy: { codigo: 'asc' },
        skip: saltar(page, pageSize),
        take: pageSize,
        include: { ciclo: true },
      }),
    ]);
    return {
      data: filas.map((fila) => ({
        idAsignatura: fila.idAsignatura.toString(),
        idCiclo: fila.idCiclo.toString(),
        ciclo: fila.ciclo.nombre,
        codigo: fila.codigo,
        nombre: fila.nombre,
        descripcion: fila.descripcion,
        horasTeoricas: numero(fila.horasTeoricas),
        horasPracticas: numero(fila.horasPracticas),
        estado: fila.estado,
      })),
      meta: metaPaginacion(total, page, pageSize),
    };
  }

  async crearAsignatura(dto: CrearAsignaturaDto, actorId: bigint) {
    const horasPracticas = dto.incluyePractica === false ? null : (dto.horasPracticas ?? null);
    if (dto.incluyePractica === true && (horasPracticas == null || horasPracticas <= 0)) {
      throw new ReglaNegocioError('Indique las horas prácticas del componente o desactive la práctica.');
    }
    const regla = validarHorasNoNegativas(dto.horasTeoricas, horasPracticas);
    if (!regla.ok) {
      throw new ReglaNegocioError(regla.mensaje);
    }
    await this.exigir(
      this.prisma.cicloAcademico.findUnique({ where: { idCiclo: id(dto.idCiclo, 'ciclo') } }),
      'ciclo',
    );
    const creado = await this.prisma.asignatura.create({
      data: {
        idCiclo: id(dto.idCiclo, 'ciclo'),
        codigo: normalizarCodigo(dto.codigo),
        nombre: dto.nombre.trim(),
        descripcion: dto.descripcion?.trim(),
        horasTeoricas: dto.horasTeoricas,
        horasPracticas,
      },
    });
    await this.auditoria.registrar({
      idUsuario: actorId,
      entidad: 'asignatura',
      referenciaId: creado.idAsignatura,
      accion: 'CREAR',
      detalle: { codigo: creado.codigo },
    });
    return { idAsignatura: creado.idAsignatura.toString() };
  }

  async editarAsignatura(idAsignatura: bigint, dto: EditarAsignaturaDto, actorId: bigint) {
    const actual = await this.prisma.asignatura.findUnique({ where: { idAsignatura } });
    if (!actual) {
      throw new BadRequestException('La asignatura no existe.');
    }
    const regla = validarHorasNoNegativas(
      dto.horasTeoricas ?? numero(actual.horasTeoricas),
      dto.horasPracticas ?? numero(actual.horasPracticas),
    );
    if (!regla.ok) {
      throw new ReglaNegocioError(regla.mensaje);
    }
    if (dto.idCiclo) {
      await this.exigir(
        this.prisma.cicloAcademico.findUnique({ where: { idCiclo: id(dto.idCiclo, 'ciclo') } }),
        'ciclo',
      );
    }
    await this.prisma.asignatura.update({
      where: { idAsignatura },
      data: {
        idCiclo: dto.idCiclo ? id(dto.idCiclo, 'ciclo') : undefined,
        nombre: dto.nombre?.trim(),
        descripcion: dto.descripcion?.trim(),
        horasTeoricas: dto.horasTeoricas,
        horasPracticas: dto.horasPracticas,
        estado: dto.estado,
      },
    });
    await this.auditoria.registrar({
      idUsuario: actorId,
      entidad: 'asignatura',
      referenciaId: idAsignatura,
      accion: 'EDITAR',
    });
    return { ok: true };
  }

  async listarDedicaciones() {
    const filas = await this.prisma.tipoDedicacion.findMany({
      where: { estado: true },
      orderBy: { nombre: 'asc' },
    });
    return filas.map((fila) => ({
      idTipoDedicacion: fila.idTipoDedicacion.toString(),
      nombre: fila.nombre,
      descripcion: fila.descripcion,
    }));
  }

  async listarDocentes(page: number, pageSize: number, q?: string) {
    const where = q
      ? {
          OR: [
            { codigoDocente: { contains: q, mode: 'insensitive' as const } },
            { nombres: { contains: q, mode: 'insensitive' as const } },
            { apellidos: { contains: q, mode: 'insensitive' as const } },
            { correoInstitucional: { contains: q, mode: 'insensitive' as const } },
          ],
        }
      : {};
    const [total, filas] = await this.prisma.$transaction([
      this.prisma.docente.count({ where }),
      this.prisma.docente.findMany({
        where,
        orderBy: { apellidos: 'asc' },
        skip: saltar(page, pageSize),
        take: pageSize,
        include: { tipoDedicacion: true },
      }),
    ]);
    return {
      data: filas.map((fila) => ({
        idDocente: fila.idDocente.toString(),
        idTipoDedicacion: fila.idTipoDedicacion.toString(),
        dedicacion: fila.tipoDedicacion.nombre,
        codigoDocente: fila.codigoDocente,
        nombres: fila.nombres,
        apellidos: fila.apellidos,
        correoInstitucional: fila.correoInstitucional,
        estado: fila.estado,
        tieneCuenta: fila.idUsuario !== null,
      })),
      meta: metaPaginacion(total, page, pageSize),
    };
  }

  async crearDocente(dto: CrearDocenteDto, actorId: bigint) {
    await this.exigir(
      this.prisma.tipoDedicacion.findUnique({
        where: { idTipoDedicacion: id(dto.idTipoDedicacion, 'dedicación') },
      }),
      'tipo de dedicación',
    );
    const creado = await this.prisma.docente.create({
      data: {
        idTipoDedicacion: id(dto.idTipoDedicacion, 'dedicación'),
        idUsuario: dto.idUsuario ? id(dto.idUsuario, 'usuario') : undefined,
        codigoDocente: normalizarCodigo(dto.codigoDocente),
        nombres: dto.nombres.trim(),
        apellidos: dto.apellidos.trim(),
        correoInstitucional: dto.correoInstitucional
          ? normalizarCorreo(dto.correoInstitucional)
          : undefined,
      },
    });
    await this.auditoria.registrar({
      idUsuario: actorId,
      entidad: 'docente',
      referenciaId: creado.idDocente,
      accion: 'CREAR',
      detalle: { codigo: creado.codigoDocente },
    });
    return { idDocente: creado.idDocente.toString() };
  }

  async editarDocente(idDocente: bigint, dto: EditarDocenteDto, actorId: bigint) {
    await this.exigir(this.prisma.docente.findUnique({ where: { idDocente } }), 'docente');
    if (dto.idTipoDedicacion) {
      await this.exigir(
        this.prisma.tipoDedicacion.findUnique({
          where: { idTipoDedicacion: id(dto.idTipoDedicacion, 'dedicación') },
        }),
        'tipo de dedicación',
      );
    }
    await this.prisma.docente.update({
      where: { idDocente },
      data: {
        idTipoDedicacion: dto.idTipoDedicacion ? id(dto.idTipoDedicacion, 'dedicación') : undefined,
        nombres: dto.nombres?.trim(),
        apellidos: dto.apellidos?.trim(),
        correoInstitucional:
          dto.correoInstitucional === undefined
            ? undefined
            : dto.correoInstitucional
              ? normalizarCorreo(dto.correoInstitucional)
              : null,
        estado: dto.estado,
      },
    });
    await this.auditoria.registrar({
      idUsuario: actorId,
      entidad: 'docente',
      referenciaId: idDocente,
      accion: 'EDITAR',
    });
    return { ok: true };
  }

  async listarSecciones(page: number, pageSize: number, q?: string, idPeriodo?: string) {
    const where: Prisma.SeccionWhereInput = {
      ...(idPeriodo ? { idPeriodo: id(idPeriodo, 'periodo') } : {}),
      ...(q ? { codigo: { contains: q, mode: 'insensitive' } } : {}),
    };
    const [total, filas] = await this.prisma.$transaction([
      this.prisma.seccion.count({ where }),
      this.prisma.seccion.findMany({
        where,
        orderBy: { codigo: 'asc' },
        skip: saltar(page, pageSize),
        take: pageSize,
        include: {
          asignatura: true,
          periodo: true,
          _count: { select: { componentes: true } },
        },
      }),
    ]);
    return {
      data: filas.map((fila) => ({
        idSeccion: fila.idSeccion.toString(),
        idAsignatura: fila.idAsignatura.toString(),
        asignatura: `${fila.asignatura.codigo} — ${fila.asignatura.nombre}`,
        idPeriodo: fila.idPeriodo.toString(),
        periodo: fila.periodo.codigo,
        codigo: fila.codigo,
        numeroVacantes: fila.numeroVacantes,
        estado: fila.estado,
        componentes: fila._count.componentes,
      })),
      meta: metaPaginacion(total, page, pageSize),
    };
  }

  async crearSeccion(dto: CrearSeccionDto, actorId: bigint) {
    const regla = validarEstadoSeccion(dto.estado);
    if (!regla.ok) {
      throw new ReglaNegocioError(regla.mensaje);
    }
    await this.exigir(
      this.prisma.asignatura.findUnique({ where: { idAsignatura: id(dto.idAsignatura, 'asignatura') } }),
      'asignatura',
    );
    await this.exigir(
      this.prisma.periodoAcademico.findUnique({ where: { idPeriodo: id(dto.idPeriodo, 'periodo') } }),
      'periodo',
    );
    const creado = await this.prisma.seccion.create({
      data: {
        idAsignatura: id(dto.idAsignatura, 'asignatura'),
        idPeriodo: id(dto.idPeriodo, 'periodo'),
        codigo: normalizarCodigo(dto.codigo),
        numeroVacantes: dto.numeroVacantes,
        estado: dto.estado,
      },
    });
    await this.auditoria.registrar({
      idUsuario: actorId,
      entidad: 'seccion',
      referenciaId: creado.idSeccion,
      accion: 'CREAR',
      detalle: { codigo: creado.codigo },
    });
    return { idSeccion: creado.idSeccion.toString() };
  }

  async editarSeccion(idSeccion: bigint, dto: EditarSeccionDto, actorId: bigint) {
    await this.exigir(this.prisma.seccion.findUnique({ where: { idSeccion } }), 'sección');
    if (dto.estado) {
      const regla = validarEstadoSeccion(dto.estado);
      if (!regla.ok) {
        throw new ReglaNegocioError(regla.mensaje);
      }
    }
    await this.prisma.seccion.update({
      where: { idSeccion },
      data: { numeroVacantes: dto.numeroVacantes, estado: dto.estado },
    });
    await this.auditoria.registrar({
      idUsuario: actorId,
      entidad: 'seccion',
      referenciaId: idSeccion,
      accion: 'EDITAR',
    });
    return { ok: true };
  }

  async listarComponentes(page: number, pageSize: number, idSeccion?: string) {
    const where = idSeccion ? { idSeccion: id(idSeccion, 'sección') } : {};
    const [total, filas] = await this.prisma.$transaction([
      this.prisma.componenteSeccion.count({ where }),
      this.prisma.componenteSeccion.findMany({
        where,
        orderBy: { idComponente: 'asc' },
        skip: saltar(page, pageSize),
        take: pageSize,
        include: { seccion: { include: { asignatura: true, periodo: true } } },
      }),
    ]);
    return {
      data: filas.map((fila) => ({
        idComponente: fila.idComponente.toString(),
        idSeccion: fila.idSeccion.toString(),
        seccion: `${fila.seccion.asignatura.codigo} / ${fila.seccion.codigo} / ${fila.seccion.periodo.codigo}`,
        tipoComponente: fila.tipoComponente,
        grupo: fila.grupo,
        horasRequeridas: numero(fila.horasRequeridas),
        descripcion: fila.descripcion,
        estado: fila.estado,
      })),
      meta: metaPaginacion(total, page, pageSize),
    };
  }

  async crearComponente(dto: CrearComponenteDto, actorId: bigint) {
    const regla = validarComponente(dto.tipoComponente, dto.horasRequeridas);
    if (!regla.ok) {
      throw new ReglaNegocioError(regla.mensaje);
    }
    await this.exigir(
      this.prisma.seccion.findUnique({ where: { idSeccion: id(dto.idSeccion, 'sección') } }),
      'sección',
    );
    const creado = await this.prisma.componenteSeccion.create({
      data: {
        idSeccion: id(dto.idSeccion, 'sección'),
        tipoComponente: dto.tipoComponente,
        grupo: dto.grupo?.trim() || 'UNICO',
        horasRequeridas: dto.horasRequeridas,
        descripcion: dto.descripcion?.trim(),
      },
    });
    await this.auditoria.registrar({
      idUsuario: actorId,
      entidad: 'componente',
      referenciaId: creado.idComponente,
      accion: 'CREAR',
      detalle: { tipo: creado.tipoComponente, horas: dto.horasRequeridas },
    });
    return { idComponente: creado.idComponente.toString() };
  }

  async editarComponente(idComponente: bigint, dto: EditarComponenteDto, actorId: bigint) {
    const actual = await this.prisma.componenteSeccion.findUnique({ where: { idComponente } });
    if (!actual) {
      throw new BadRequestException('El componente no existe.');
    }
    const tipo = dto.tipoComponente ?? actual.tipoComponente;
    const horas = dto.horasRequeridas ?? Number(actual.horasRequeridas);
    const regla = validarComponente(tipo, horas);
    if (!regla.ok) {
      throw new ReglaNegocioError(regla.mensaje);
    }
    await this.prisma.componenteSeccion.update({
      where: { idComponente },
      data: {
        tipoComponente: dto.tipoComponente,
        grupo: dto.grupo?.trim(),
        horasRequeridas: dto.horasRequeridas,
        descripcion: dto.descripcion?.trim(),
        estado: dto.estado,
      },
    });
    await this.auditoria.registrar({
      idUsuario: actorId,
      entidad: 'componente',
      referenciaId: idComponente,
      accion: 'EDITAR',
    });
    return { ok: true };
  }

  private async exigir<T>(promesa: Promise<T | null>, etiqueta: string): Promise<T> {
    const registro = await promesa;
    if (!registro) {
      throw new BadRequestException(`El ${etiqueta} indicado no existe.`);
    }
    return registro;
  }
}
