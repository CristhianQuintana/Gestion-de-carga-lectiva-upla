import { BadRequestException, ForbiddenException, Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../../shared/prisma/prisma.service';
import { ReglaNegocioError } from '../../../shared/filters/filtro-excepciones';
import { metaPaginacion, saltar } from '../../../shared/http/paginacion';
import { AuditoriaService } from '../../auditoria/application/auditoria.service';
import { fechaUtc, formatearFecha } from '../../catalogos/domain/reglas-catalogo';
import { IdentidadAutenticada } from '../../seguridad/domain/identidad';
import { PERMISOS } from '../../seguridad/domain/permisos';
import {
  CrearDemandaDto,
  CrearDisponibilidadDto,
  CrearFuenteDto,
  CrearPerfilDto,
  CrearReglaDto,
  CrearRequisitoDto,
  EditarDemandaDto,
  EditarDisponibilidadDto,
  EditarPerfilDto,
  EditarReglaDto,
} from '../dto/planificacion.dto';
import {
  componentesCompletos,
  estadoDemanda,
  formatearHora,
  franjasSeSolapan,
  horaUtc,
  interpretarDisponibilidad,
  mensajeDisponibilidad,
  situacionSeccion,
  validarFranja,
  validarRegla,
  vigenciasSeCruzan,
} from '../domain/reglas-planificacion';

function id(valor: string, etiqueta: string): bigint {
  if (!/^\d+$/.test(valor)) {
    throw new BadRequestException(`El identificador de ${etiqueta} no es válido.`);
  }
  return BigInt(valor);
}

function numero(valor: Prisma.Decimal | number | null | undefined): number {
  if (valor == null) {
    return 0;
  }
  return Number(valor);
}

@Injectable()
export class PlanificacionService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditoria: AuditoriaService,
  ) {}

  async listarFuentes(page: number, pageSize: number, tipo?: string) {
    const where = tipo ? { tipo } : {};
    const [total, filas] = await this.prisma.$transaction([
      this.prisma.fuenteEvidencia.count({ where }),
      this.prisma.fuenteEvidencia.findMany({
        where,
        orderBy: { registradoEn: 'desc' },
        skip: saltar(page, pageSize),
        take: pageSize,
      }),
    ]);
    return {
      data: filas.map((fila) => ({
        idFuente: fila.idFuente.toString(),
        tipo: fila.tipo,
        codigo: fila.codigo,
        descripcion: fila.descripcion,
        registradoEn: fila.registradoEn.toISOString(),
      })),
      meta: metaPaginacion(total, page, pageSize),
    };
  }

  async crearFuente(dto: CrearFuenteDto, actorId: bigint, rutaArchivo?: string | null) {
    const creada = await this.prisma.fuenteEvidencia.create({
      data: {
        tipo: dto.tipo,
        codigo: dto.codigo?.trim() || null,
        descripcion: dto.descripcion.trim(),
        rutaArchivo: rutaArchivo?.trim() || null,
        registradoPor: actorId,
      },
    });
    await this.auditoria.registrar({
      idUsuario: actorId,
      entidad: 'fuente_evidencia',
      referenciaId: creada.idFuente,
      accion: 'CREAR',
      detalle: { tipo: creada.tipo, codigo: creada.codigo, conArchivo: Boolean(rutaArchivo) },
    });
    return {
      idFuente: creada.idFuente.toString(),
      rutaArchivo: creada.rutaArchivo,
    };
  }

  async obtenerFuente(idFuente: bigint) {
    const fuente = await this.prisma.fuenteEvidencia.findUnique({ where: { idFuente } });
    if (!fuente) {
      throw new BadRequestException('La fuente no existe.');
    }
    return fuente;
  }

  async listarDemandas(page: number, pageSize: number, idPeriodo?: string, q?: string) {
    const where: Prisma.DemandaAcademicaWhereInput = {
      AND: [
        idPeriodo ? { seccion: { idPeriodo: id(idPeriodo, 'periodo') } } : {},
        q
          ? {
              OR: [
                { seccion: { asignatura: { nombre: { contains: q, mode: 'insensitive' } } } },
                { seccion: { asignatura: { codigo: { contains: q, mode: 'insensitive' } } } },
                { seccion: { codigo: { contains: q, mode: 'insensitive' } } },
              ],
            }
          : {},
      ],
    };
    const [total, filas] = await this.prisma.$transaction([
      this.prisma.demandaAcademica.count({ where }),
      this.prisma.demandaAcademica.findMany({
        where,
        orderBy: { fechaRegistro: 'desc' },
        skip: saltar(page, pageSize),
        take: pageSize,
        include: {
          fuente: true,
          seccion: { include: { asignatura: true, periodo: true } },
        },
      }),
    ]);
    return {
      data: filas.map((fila) => ({
        idDemanda: fila.idDemanda.toString(),
        idSeccion: fila.idSeccion.toString(),
        asignatura: fila.seccion.asignatura.nombre,
        codigoAsignatura: fila.seccion.asignatura.codigo,
        seccion: fila.seccion.codigo,
        periodo: fila.seccion.periodo.codigo,
        cantidadEstimada: fila.cantidadEstimada,
        fechaRegistro: formatearFecha(fila.fechaRegistro),
        observacion: fila.observacion,
        estado: fila.estado,
        fuente: fila.fuente
          ? { idFuente: fila.fuente.idFuente.toString(), codigo: fila.fuente.codigo, descripcion: fila.fuente.descripcion }
          : null,
      })),
      meta: metaPaginacion(total, page, pageSize),
    };
  }

  async situacion(idPeriodo: string) {
    const periodo = id(idPeriodo, 'periodo');
    const secciones = await this.prisma.seccion.findMany({
      where: { idPeriodo: periodo, estado: { not: 'INACTIVA' } },
      include: {
        asignatura: { include: { ciclo: true } },
        componentes: true,
        demandas: { include: { fuente: true } },
      },
      orderBy: [{ asignatura: { codigo: 'asc' } }, { codigo: 'asc' }],
    });
    const data = secciones.map((seccion) => {
      const componentes = seccion.componentes.map((componente) => ({
        tipo: componente.tipoComponente,
        horas: numero(componente.horasRequeridas),
        activo: componente.estado,
      }));
      const demandas = seccion.demandas.map((demanda) => ({
        estado: demanda.estado,
        tieneFuente: demanda.idFuente != null,
      }));
      const horasTeoricas = numero(seccion.asignatura.horasTeoricas);
      const horasPracticas = numero(seccion.asignatura.horasPracticas);
      return {
        idSeccion: seccion.idSeccion.toString(),
        codigoAsignatura: seccion.asignatura.codigo,
        asignatura: seccion.asignatura.nombre,
        ciclo: seccion.asignatura.ciclo.nombre,
        seccion: seccion.codigo,
        vacantes: seccion.numeroVacantes,
        horasTeoricas,
        horasPracticas,
        componentes: componentes.filter((componente) => componente.activo).length,
        componentesCompletos: componentesCompletos({ horasTeoricas, horasPracticas, componentes }),
        demandas: seccion.demandas.filter((demanda) => demanda.estado !== 'INACTIVA').length,
        situacion: situacionSeccion({ horasTeoricas, horasPracticas, componentes, demandas }),
      };
    });
    const resumen = {
      total: data.length,
      completas: data.filter((fila) => fila.situacion === 'COMPLETA').length,
      incompletas: data.filter((fila) => fila.situacion === 'INCOMPLETA').length,
      noSustentadas: data.filter((fila) => fila.situacion === 'NO_SUSTENTADA').length,
      sinDemanda: data.filter((fila) => fila.situacion === 'SIN_DEMANDA').length,
    };
    return { data, resumen };
  }

  async crearDemanda(dto: CrearDemandaDto, actorId: bigint) {
    const idSeccion = id(dto.idSeccion, 'sección');
    const seccion = await this.prisma.seccion.findUnique({ where: { idSeccion } });
    if (!seccion || seccion.estado === 'INACTIVA') {
      throw new ReglaNegocioError('La demanda debe asociarse a una sección vigente.');
    }
    const idFuente = dto.idFuente ? id(dto.idFuente, 'fuente') : null;
    if (idFuente) {
      await this.exigirFuente(idFuente);
    }
    const estado = estadoDemanda(idFuente != null);
    const creada = await this.prisma.demandaAcademica.create({
      data: {
        idSeccion,
        idFuente,
        cantidadEstimada: dto.cantidadEstimada ?? null,
        fechaRegistro: fechaUtc(dto.fechaRegistro),
        observacion: dto.observacion?.trim() || null,
        estado,
        registradoPor: actorId,
      },
    });
    await this.auditoria.registrar({
      idUsuario: actorId,
      entidad: 'demanda',
      referenciaId: creada.idDemanda,
      accion: 'CREAR',
      detalle: { idSeccion: dto.idSeccion, estado },
    });
    return { idDemanda: creada.idDemanda.toString(), estado };
  }

  async editarDemanda(idDemanda: bigint, dto: EditarDemandaDto, actorId: bigint) {
    const actual = await this.prisma.demandaAcademica.findUnique({ where: { idDemanda } });
    if (!actual) {
      throw new BadRequestException('La demanda no existe.');
    }
    if (dto.estado === 'INACTIVA') {
      await this.prisma.demandaAcademica.update({
        where: { idDemanda },
        data: { estado: 'INACTIVA' },
      });
      await this.auditoria.registrar({
        idUsuario: actorId,
        entidad: 'demanda',
        referenciaId: idDemanda,
        accion: 'DESACTIVAR',
      });
      return { idDemanda: idDemanda.toString(), estado: 'INACTIVA' };
    }
    const idFuente = dto.sinFuente ? null : dto.idFuente ? id(dto.idFuente, 'fuente') : actual.idFuente;
    if (idFuente) {
      await this.exigirFuente(idFuente);
    }
    const estado = estadoDemanda(idFuente != null);
    await this.prisma.demandaAcademica.update({
      where: { idDemanda },
      data: {
        idFuente,
        estado,
        cantidadEstimada: dto.cantidadEstimada ?? actual.cantidadEstimada,
        observacion: dto.observacion?.trim() ?? actual.observacion,
      },
    });
    await this.auditoria.registrar({
      idUsuario: actorId,
      entidad: 'demanda',
      referenciaId: idDemanda,
      accion: 'EDITAR',
      detalle: { estado },
    });
    return { idDemanda: idDemanda.toString(), estado };
  }

  async listarDisponibilidades(
    identidad: IdentidadAutenticada,
    page: number,
    pageSize: number,
    filtros: { idDocente?: string; idPeriodo?: string; diaSemana?: number; hora?: string },
  ) {
    const idDocente = await this.resolverDocente(identidad, filtros.idDocente);
    const where: Prisma.DisponibilidadDocenteWhereInput = {
      estado: true,
      ...(idDocente ? { idDocente } : {}),
      ...(filtros.idPeriodo ? { idPeriodo: id(filtros.idPeriodo, 'periodo') } : {}),
      ...(filtros.diaSemana ? { diaSemana: filtros.diaSemana } : {}),
    };
    const [total, conFuente, filas] = await this.prisma.$transaction([
      this.prisma.disponibilidadDocente.count({ where }),
      this.prisma.disponibilidadDocente.count({ where: { ...where, idFuente: { not: null } } }),
      this.prisma.disponibilidadDocente.findMany({
        where,
        orderBy: [{ diaSemana: 'asc' }, { horaInicio: 'asc' }],
        skip: saltar(page, pageSize),
        take: pageSize,
        include: { docente: true, periodo: true, fuente: true },
      }),
    ]);
    const hora = filtros.hora;
    const visibles = hora
      ? filas.filter((fila) => {
          const inicio = formatearHora(fila.horaInicio);
          const fin = formatearHora(fila.horaFin);
          return franjasSeSolapan(inicio, fin, hora, horaSiguiente(hora));
        })
      : filas;
    const situacion = idDocente && filtros.idPeriodo ? interpretarDisponibilidad(total, conFuente) : null;
    return {
      situacion,
      mensaje: situacion ? mensajeDisponibilidad(situacion) : null,
      data: visibles.map((fila) => ({
        idDisponibilidad: fila.idDisponibilidad.toString(),
        idDocente: fila.idDocente.toString(),
        docente: `${fila.docente.apellidos}, ${fila.docente.nombres}`,
        codigoDocente: fila.docente.codigoDocente,
        periodo: fila.periodo.codigo,
        diaSemana: fila.diaSemana,
        horaInicio: formatearHora(fila.horaInicio),
        horaFin: formatearHora(fila.horaFin),
        fechaInicioVigencia: formatearFecha(fila.fechaInicioVigencia),
        fechaFinVigencia: fila.fechaFinVigencia ? formatearFecha(fila.fechaFinVigencia) : null,
        fuente: fila.fuente
          ? { codigo: fila.fuente.codigo, descripcion: fila.fuente.descripcion }
          : null,
        sustento: fila.idFuente ? 'CON_FUENTE' : 'SIN_FUENTE',
      })),
      meta: metaPaginacion(hora ? visibles.length : total, page, pageSize),
    };
  }

  async cobertura(idPeriodo: string) {
    const periodo = id(idPeriodo, 'periodo');
    const docentes = await this.prisma.docente.findMany({
      where: { estado: true },
      orderBy: { apellidos: 'asc' },
      include: {
        tipoDedicacion: true,
        disponibilidades: { where: { idPeriodo: periodo, estado: true } },
      },
    });
    const data = docentes.map((docente) => {
      const total = docente.disponibilidades.length;
      const conFuente = docente.disponibilidades.filter((fila) => fila.idFuente != null).length;
      const situacion = interpretarDisponibilidad(total, conFuente);
      return {
        idDocente: docente.idDocente.toString(),
        codigoDocente: docente.codigoDocente,
        docente: `${docente.apellidos}, ${docente.nombres}`,
        dedicacion: docente.tipoDedicacion.nombre,
        franjas: total,
        situacion,
      };
    });
    return {
      data,
      resumen: {
        documentada: data.filter((fila) => fila.situacion === 'DOCUMENTADA').length,
        sinSustento: data.filter((fila) => fila.situacion === 'SIN_SUSTENTO').length,
        noDocumentada: data.filter((fila) => fila.situacion === 'NO_DOCUMENTADA').length,
      },
    };
  }

  async crearDisponibilidad(dto: CrearDisponibilidadDto, actorId: bigint) {
    const regla = validarFranja(dto);
    if (!regla.ok) {
      throw new ReglaNegocioError(regla.mensaje);
    }
    const idDocente = id(dto.idDocente, 'docente');
    const idPeriodo = id(dto.idPeriodo, 'periodo');
    const docente = await this.prisma.docente.findUnique({ where: { idDocente } });
    const periodo = await this.prisma.periodoAcademico.findUnique({ where: { idPeriodo } });
    if (!docente || !docente.estado || !periodo) {
      throw new ReglaNegocioError('La disponibilidad exige un docente activo y un periodo existente.');
    }
    const idFuente = dto.idFuente ? id(dto.idFuente, 'fuente') : null;
    if (idFuente) {
      await this.exigirFuente(idFuente);
    }
    const existentes = await this.prisma.disponibilidadDocente.findMany({
      where: { idDocente, idPeriodo, diaSemana: dto.diaSemana, estado: true },
    });
    const cruce = existentes.some((fila) => {
      const cruzaHora = franjasSeSolapan(
        dto.horaInicio,
        dto.horaFin,
        formatearHora(fila.horaInicio),
        formatearHora(fila.horaFin),
      );
      const cruzaVigencia = vigenciasSeCruzan(
        dto.fechaInicioVigencia,
        dto.fechaFinVigencia ?? null,
        formatearFecha(fila.fechaInicioVigencia),
        fila.fechaFinVigencia ? formatearFecha(fila.fechaFinVigencia) : null,
      );
      return cruzaHora && cruzaVigencia;
    });
    if (cruce) {
      throw new ReglaNegocioError(
        'La franja se cruza con otra disponibilidad activa del mismo docente, periodo y día.',
      );
    }
    const creada = await this.prisma.disponibilidadDocente.create({
      data: {
        idDocente,
        idPeriodo,
        diaSemana: dto.diaSemana,
        horaInicio: horaUtc(dto.horaInicio),
        horaFin: horaUtc(dto.horaFin),
        fechaInicioVigencia: fechaUtc(dto.fechaInicioVigencia),
        fechaFinVigencia: dto.fechaFinVigencia ? fechaUtc(dto.fechaFinVigencia) : null,
        idFuente,
      },
    });
    await this.auditoria.registrar({
      idUsuario: actorId,
      entidad: 'disponibilidad',
      referenciaId: creada.idDisponibilidad,
      accion: 'CREAR',
      detalle: { idDocente: dto.idDocente, diaSemana: dto.diaSemana, sustento: idFuente != null },
    });
    return {
      idDisponibilidad: creada.idDisponibilidad.toString(),
      sustento: idFuente ? 'CON_FUENTE' : 'SIN_FUENTE',
    };
  }

  async editarDisponibilidad(idDisponibilidad: bigint, dto: EditarDisponibilidadDto, actorId: bigint) {
    const actual = await this.prisma.disponibilidadDocente.findUnique({ where: { idDisponibilidad } });
    if (!actual) {
      throw new BadRequestException('La disponibilidad no existe.');
    }
    await this.prisma.disponibilidadDocente.update({
      where: { idDisponibilidad },
      data: { estado: dto.estado ?? actual.estado },
    });
    await this.auditoria.registrar({
      idUsuario: actorId,
      entidad: 'disponibilidad',
      referenciaId: idDisponibilidad,
      accion: dto.estado === false ? 'DESACTIVAR' : 'EDITAR',
    });
    return { idDisponibilidad: idDisponibilidad.toString(), estado: dto.estado ?? actual.estado };
  }

  async listarRequisitos(idAsignatura?: string) {
    const filas = await this.prisma.requisitoPerfil.findMany({
      where: {
        estado: true,
        ...(idAsignatura ? { idAsignatura: id(idAsignatura, 'asignatura') } : {}),
      },
      include: { asignatura: true },
      orderBy: { nombre: 'asc' },
      take: 200,
    });
    return {
      data: filas.map((fila) => ({
        idRequisito: fila.idRequisito.toString(),
        idAsignatura: fila.idAsignatura.toString(),
        asignatura: fila.asignatura.nombre,
        codigoAsignatura: fila.asignatura.codigo,
        nombre: fila.nombre,
        descripcion: fila.descripcion,
        esObligatorio: fila.esObligatorio,
      })),
    };
  }

  async crearRequisito(dto: CrearRequisitoDto, actorId: bigint) {
    const idAsignatura = id(dto.idAsignatura, 'asignatura');
    const asignatura = await this.prisma.asignatura.findUnique({ where: { idAsignatura } });
    if (!asignatura) {
      throw new ReglaNegocioError('El requisito debe asociarse a una asignatura existente.');
    }
    const creado = await this.prisma.requisitoPerfil.create({
      data: {
        idAsignatura,
        nombre: dto.nombre.trim(),
        descripcion: dto.descripcion?.trim() || null,
        esObligatorio: dto.esObligatorio,
      },
    });
    await this.auditoria.registrar({
      idUsuario: actorId,
      entidad: 'requisito_perfil',
      referenciaId: creado.idRequisito,
      accion: 'CREAR',
      detalle: { nombre: creado.nombre },
    });
    return { idRequisito: creado.idRequisito.toString() };
  }

  async listarPerfiles(idDocente?: string) {
    const filas = await this.prisma.perfilDocente.findMany({
      where: idDocente ? { idDocente: id(idDocente, 'docente') } : {},
      include: { docente: true, requisito: { include: { asignatura: true } } },
      orderBy: { fechaVerificacion: 'desc' },
      take: 200,
    });
    return {
      data: filas.map((fila) => ({
        idPerfil: fila.idPerfil.toString(),
        idDocente: fila.idDocente.toString(),
        docente: `${fila.docente.apellidos}, ${fila.docente.nombres}`,
        codigoDocente: fila.docente.codigoDocente,
        requisito: fila.requisito.nombre,
        asignatura: fila.requisito.asignatura.nombre,
        esObligatorio: fila.requisito.esObligatorio,
        cumple: fila.cumple,
        observacion: fila.observacion,
        evidenciaRuta: fila.evidenciaRuta,
        idFuente: fila.idFuente?.toString() ?? null,
        fechaVerificacion: fila.fechaVerificacion.toISOString(),
        vigenteHasta: fila.vigenteHasta ? formatearFecha(fila.vigenteHasta) : null,
      })),
    };
  }

  async crearPerfil(dto: CrearPerfilDto, actorId: bigint) {
    const idDocente = id(dto.idDocente, 'docente');
    const idRequisito = id(dto.idRequisito, 'requisito');
    const [docente, requisito] = await Promise.all([
      this.prisma.docente.findUnique({ where: { idDocente } }),
      this.prisma.requisitoPerfil.findUnique({ where: { idRequisito } }),
    ]);
    if (!docente || !requisito || !requisito.estado) {
      throw new ReglaNegocioError('El perfil exige un docente y un requisito vigente.');
    }
    const idFuente = dto.idFuente ? id(dto.idFuente, 'fuente') : null;
    if (idFuente) {
      const fuente = await this.prisma.fuenteEvidencia.findUnique({ where: { idFuente } });
      if (!fuente) {
        throw new ReglaNegocioError('La fuente de evidencia no existe.');
      }
    }
    const creado = await this.prisma.perfilDocente.create({
      data: {
        idDocente,
        idRequisito,
        cumple: dto.cumple,
        observacion: dto.observacion?.trim() || null,
        evidenciaRuta: dto.evidenciaRuta?.trim() || null,
        idFuente,
        fechaVerificacion: new Date(),
        verificadoPor: actorId,
        vigenteHasta: dto.vigenteHasta ? fechaUtc(dto.vigenteHasta) : null,
      },
    });
    await this.auditoria.registrar({
      idUsuario: actorId,
      entidad: 'perfil_docente',
      referenciaId: creado.idPerfil,
      accion: 'CREAR',
      detalle: { cumple: dto.cumple, idDocente: dto.idDocente },
    });
    return { idPerfil: creado.idPerfil.toString(), cumple: creado.cumple };
  }

  async editarPerfil(idPerfil: bigint, dto: EditarPerfilDto, actorId: bigint) {
    const actual = await this.prisma.perfilDocente.findUnique({ where: { idPerfil } });
    if (!actual) {
      throw new BadRequestException('El perfil no existe.');
    }
    const actualizado = await this.prisma.perfilDocente.update({
      where: { idPerfil },
      data: {
        cumple: dto.cumple ?? actual.cumple,
        observacion: dto.observacion?.trim() ?? actual.observacion,
        vigenteHasta: dto.vigenteHasta ? fechaUtc(dto.vigenteHasta) : actual.vigenteHasta,
        verificadoPor: actorId,
        fechaVerificacion: new Date(),
      },
    });
    await this.auditoria.registrar({
      idUsuario: actorId,
      entidad: 'perfil_docente',
      referenciaId: idPerfil,
      accion: 'EDITAR',
      detalle: { cumple: actualizado.cumple },
    });
    return { idPerfil: idPerfil.toString(), cumple: actualizado.cumple };
  }

  async listarReglas(idPeriodo?: string) {
    const filas = await this.prisma.reglaCargaLectiva.findMany({
      where: idPeriodo ? { idPeriodo: id(idPeriodo, 'periodo') } : {},
      include: { periodo: true, dedicacion: true },
      orderBy: { idRegla: 'desc' },
      take: 100,
    });
    return {
      data: filas.map((fila) => this.presentarRegla(fila)),
    };
  }

  async crearRegla(dto: CrearReglaDto, actorId: bigint) {
    const fuente = dto.fuenteNormativa?.trim() || null;
    const regla = validarRegla({
      estado: dto.estado,
      horasMinimas: dto.horasMinimas ?? null,
      horasMaximas: dto.horasMaximas ?? null,
      fuenteNormativa: fuente,
      fechaInicioVigencia: dto.fechaInicioVigencia,
      fechaFinVigencia: dto.fechaFinVigencia ?? null,
    });
    if (!regla.ok) {
      throw new ReglaNegocioError(regla.mensaje);
    }
    const creada = await this.prisma.reglaCargaLectiva.create({
      data: {
        idPeriodo: id(dto.idPeriodo, 'periodo'),
        idTipoDedicacion: id(dto.idTipoDedicacion, 'dedicación'),
        horasMinimas: dto.horasMinimas ?? null,
        horasMaximas: dto.horasMaximas ?? null,
        fechaInicioVigencia: fechaUtc(dto.fechaInicioVigencia),
        fechaFinVigencia: dto.fechaFinVigencia ? fechaUtc(dto.fechaFinVigencia) : null,
        fuenteNormativa: fuente,
        estado: dto.estado,
        registradaPor: actorId,
      },
      include: { periodo: true, dedicacion: true },
    });
    await this.auditoria.registrar({
      idUsuario: actorId,
      entidad: 'regla_carga',
      referenciaId: creada.idRegla,
      accion: 'CREAR',
      detalle: { estado: creada.estado, aplicaComoNorma: creada.estado === 'VIGENTE' },
    });
    return this.presentarRegla(creada);
  }

  async editarRegla(idRegla: bigint, dto: EditarReglaDto, actorId: bigint) {
    const actual = await this.prisma.reglaCargaLectiva.findUnique({ where: { idRegla } });
    if (!actual) {
      throw new BadRequestException('La regla no existe.');
    }
    const estado = dto.estado ?? actual.estado;
    const fuente = dto.fuenteNormativa !== undefined ? dto.fuenteNormativa.trim() || null : actual.fuenteNormativa;
    const horasMinimas = dto.horasMinimas ?? (actual.horasMinimas == null ? null : Number(actual.horasMinimas));
    const horasMaximas = dto.horasMaximas ?? (actual.horasMaximas == null ? null : Number(actual.horasMaximas));
    const fechaInicio = dto.fechaInicioVigencia ?? formatearFecha(actual.fechaInicioVigencia);
    const fechaFin =
      dto.fechaFinVigencia !== undefined
        ? dto.fechaFinVigencia
        : actual.fechaFinVigencia
          ? formatearFecha(actual.fechaFinVigencia)
          : null;
    const regla = validarRegla({
      estado,
      horasMinimas,
      horasMaximas,
      fuenteNormativa: fuente,
      fechaInicioVigencia: fechaInicio,
      fechaFinVigencia: fechaFin,
    });
    if (!regla.ok) {
      throw new ReglaNegocioError(regla.mensaje);
    }
    const actualizada = await this.prisma.reglaCargaLectiva.update({
      where: { idRegla },
      data: {
        estado,
        fuenteNormativa: fuente,
        horasMinimas,
        horasMaximas,
        fechaInicioVigencia: fechaUtc(fechaInicio),
        fechaFinVigencia: fechaFin ? fechaUtc(fechaFin) : null,
      },
      include: { periodo: true, dedicacion: true },
    });
    await this.auditoria.registrar({
      idUsuario: actorId,
      entidad: 'regla_carga',
      referenciaId: idRegla,
      accion: estado === 'INACTIVA' ? 'DESACTIVAR' : 'EDITAR',
      detalle: { estado, aplicaComoNorma: estado === 'VIGENTE' },
    });
    return this.presentarRegla(actualizada);
  }

  private presentarRegla(fila: {
    idRegla: bigint;
    estado: string;
    horasMinimas: Prisma.Decimal | null;
    horasMaximas: Prisma.Decimal | null;
    fuenteNormativa: string | null;
    fechaInicioVigencia: Date;
    fechaFinVigencia: Date | null;
    periodo: { codigo: string };
    dedicacion: { nombre: string; idTipoDedicacion: bigint };
    idPeriodo: bigint;
  }) {
    return {
      idRegla: fila.idRegla.toString(),
      idPeriodo: fila.idPeriodo.toString(),
      periodo: fila.periodo.codigo,
      idTipoDedicacion: fila.dedicacion.idTipoDedicacion.toString(),
      dedicacion: fila.dedicacion.nombre,
      horasMinimas: fila.horasMinimas == null ? null : Number(fila.horasMinimas),
      horasMaximas: fila.horasMaximas == null ? null : Number(fila.horasMaximas),
      fuenteNormativa: fila.fuenteNormativa,
      fechaInicioVigencia: formatearFecha(fila.fechaInicioVigencia),
      fechaFinVigencia: fila.fechaFinVigencia ? formatearFecha(fila.fechaFinVigencia) : null,
      estado: fila.estado,
      aplicaComoNorma: fila.estado === 'VIGENTE',
    };
  }

  private async exigirFuente(idFuente: bigint) {
    const fuente = await this.prisma.fuenteEvidencia.findUnique({ where: { idFuente } });
    if (!fuente) {
      throw new ReglaNegocioError('La fuente de sustento no existe.');
    }
  }

  private async resolverDocente(identidad: IdentidadAutenticada, solicitado?: string): Promise<bigint | undefined> {
    const veTodos = identidad.permisos.includes(PERMISOS.DISPONIBILIDADES_LEER);
    if (veTodos) {
      return solicitado ? id(solicitado, 'docente') : undefined;
    }
    const propio = await this.prisma.docente.findUnique({ where: { idUsuario: identidad.idUsuario } });
    if (!propio) {
      throw new ReglaNegocioError('Su cuenta no tiene una ficha docente vinculada.');
    }
    if (solicitado && id(solicitado, 'docente') !== propio.idDocente) {
      throw new ForbiddenException('Solo puede consultar su propia disponibilidad.');
    }
    return propio.idDocente;
  }
}

function horaSiguiente(hora: string): string {
  const [horas, minutos] = hora.split(':').map(Number);
  const total = horas * 60 + minutos + 1;
  const h = Math.min(23, Math.floor(total / 60));
  const m = total >= 24 * 60 ? 59 : total % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}
