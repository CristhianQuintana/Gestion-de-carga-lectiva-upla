import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Res,
  StreamableFile,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { createReadStream, existsSync, mkdirSync } from 'fs';
import { diskStorage } from 'multer';
import { extname, join, resolve } from 'path';
import type { Response } from 'express';
import { Permisos, PermisosAlguno } from '../../../shared/decorators/seguridad.decorators';
import { UsuarioActual } from '../../../shared/decorators/usuario-actual.decorator';
import { PaginacionDto } from '../../../shared/http/paginacion';
import { IdentidadAutenticada } from '../../seguridad/domain/identidad';
import { PERMISOS } from '../../seguridad/domain/permisos';
import { PlanificacionService } from '../application/planificacion.service';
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

const DIR_EVIDENCIAS = join(process.cwd(), 'uploads', 'evidencias');

function idParam(valor: string): bigint {
  if (!/^\d+$/.test(valor)) {
    throw new BadRequestException('El identificador no es válido.');
  }
  return BigInt(valor);
}

function paginar(query: Record<string, unknown>): PaginacionDto {
  const dto = plainToInstance(PaginacionDto, query, { enableImplicitConversion: true });
  if (validateSync(dto).length) {
    throw new BadRequestException('Los parámetros de paginación no son válidos.');
  }
  return dto;
}

@ApiTags('planificacion')
@Controller()
export class PlanificacionController {
  constructor(private readonly planificacion: PlanificacionService) {}

  @Get('fuentes')
  @Permisos(PERMISOS.FUENTES_LEER)
  @ApiOperation({ summary: 'Listar fuentes de sustento' })
  fuentes(@Query() query: Record<string, unknown>) {
    const pagina = paginar(query);
    const tipo = typeof query.tipo === 'string' ? query.tipo : undefined;
    return this.planificacion.listarFuentes(pagina.page, pagina.pageSize, tipo);
  }

  @Post('fuentes')
  @Permisos(PERMISOS.FUENTES_CREAR)
  @ApiOperation({ summary: 'Registrar una fuente de sustento' })
  crearFuente(@Body() dto: CrearFuenteDto, @UsuarioActual() actor: IdentidadAutenticada) {
    return this.planificacion.crearFuente(dto, actor.idUsuario);
  }

  @Post('fuentes/archivo')
  @Permisos(PERMISOS.FUENTES_CREAR)
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Registrar fuente de sustento con archivo de evidencia' })
  @UseInterceptors(
    FileInterceptor('archivo', {
      limits: { fileSize: 5 * 1024 * 1024 },
      fileFilter: (_req, file, cb) => {
        const ok = /pdf|png|jpe?g|webp|txt|docx?$/i.test(extname(file.originalname));
        cb(ok ? null : new BadRequestException('Formato de evidencia no permitido.'), ok);
      },
      storage: diskStorage({
        destination: (_req, _file, cb) => {
          mkdirSync(DIR_EVIDENCIAS, { recursive: true });
          cb(null, DIR_EVIDENCIAS);
        },
        filename: (_req, file, cb) => {
          const seguro = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}${extname(file.originalname).toLowerCase()}`;
          cb(null, seguro);
        },
      }),
    }),
  )
  async crearFuenteArchivo(
    @UploadedFile() archivo: Express.Multer.File | undefined,
    @Body() cuerpo: { tipo?: string; codigo?: string; descripcion?: string },
    @UsuarioActual() actor: IdentidadAutenticada,
  ) {
    if (!archivo) {
      throw new BadRequestException('Adjunte el archivo de evidencia.');
    }
    const dto = plainToInstance(
      CrearFuenteDto,
      {
        tipo: cuerpo.tipo,
        codigo: cuerpo.codigo,
        descripcion: cuerpo.descripcion,
      },
      { enableImplicitConversion: true },
    );
    if (validateSync(dto).length) {
      throw new BadRequestException('Los datos de la fuente no son válidos.');
    }
    const relativa = join('uploads', 'evidencias', archivo.filename).replace(/\\/g, '/');
    return this.planificacion.crearFuente(dto, actor.idUsuario, relativa);
  }

  @Get('fuentes/:id/archivo')
  @PermisosAlguno(PERMISOS.FUENTES_LEER, PERMISOS.PERFILES_LEER, PERMISOS.DEMANDAS_LEER)
  @ApiOperation({ summary: 'Descargar archivo de evidencia autorizado' })
  async descargarFuente(@Param('id') id: string, @Res({ passthrough: true }) res: Response) {
    const fuente = await this.planificacion.obtenerFuente(idParam(id));
    if (!fuente.rutaArchivo) {
      throw new BadRequestException('Esta fuente no tiene archivo adjunto.');
    }
    const absoluta = resolve(process.cwd(), fuente.rutaArchivo);
    const base = resolve(DIR_EVIDENCIAS);
    if (!existsSync(absoluta) || !absoluta.startsWith(base)) {
      throw new BadRequestException('El archivo de evidencia no está disponible.');
    }
    res.set({
      'Content-Type': 'application/octet-stream',
      'Content-Disposition': `attachment; filename="${fuente.codigo ?? 'evidencia'}${extname(absoluta)}"`,
    });
    return new StreamableFile(createReadStream(absoluta));
  }

  @Get('demandas/situacion')
  @Permisos(PERMISOS.DEMANDAS_LEER)
  @ApiOperation({ summary: 'Situación de demanda y componentes por sección' })
  situacion(@Query('idPeriodo') idPeriodo: string) {
    if (!idPeriodo) {
      throw new BadRequestException('Indique el periodo.');
    }
    return this.planificacion.situacion(idPeriodo);
  }

  @Get('demandas')
  @Permisos(PERMISOS.DEMANDAS_LEER)
  @ApiOperation({ summary: 'Listar demandas académicas' })
  demandas(@Query() query: Record<string, unknown>) {
    const pagina = paginar(query);
    const idPeriodo = typeof query.idPeriodo === 'string' ? query.idPeriodo : undefined;
    return this.planificacion.listarDemandas(pagina.page, pagina.pageSize, idPeriodo, pagina.q);
  }

  @Post('demandas')
  @Permisos(PERMISOS.DEMANDAS_CREAR)
  @ApiOperation({ summary: 'Registrar demanda de una sección' })
  crearDemanda(@Body() dto: CrearDemandaDto, @UsuarioActual() actor: IdentidadAutenticada) {
    return this.planificacion.crearDemanda(dto, actor.idUsuario);
  }

  @Patch('demandas/:id')
  @Permisos(PERMISOS.DEMANDAS_EDITAR)
  @ApiOperation({ summary: 'Actualizar o desactivar una demanda' })
  editarDemanda(
    @Param('id') id: string,
    @Body() dto: EditarDemandaDto,
    @UsuarioActual() actor: IdentidadAutenticada,
  ) {
    return this.planificacion.editarDemanda(idParam(id), dto, actor.idUsuario);
  }

  @Get('disponibilidades/cobertura')
  @Permisos(PERMISOS.DISPONIBILIDADES_LEER)
  @ApiOperation({ summary: 'Cobertura de disponibilidad documentada por docente' })
  cobertura(@Query('idPeriodo') idPeriodo: string) {
    if (!idPeriodo) {
      throw new BadRequestException('Indique el periodo.');
    }
    return this.planificacion.cobertura(idPeriodo);
  }

  @Get('disponibilidades')
  @PermisosAlguno(PERMISOS.DISPONIBILIDADES_LEER, PERMISOS.DISPONIBILIDADES_PROPIA)
  @ApiOperation({ summary: 'Consultar franjas de disponibilidad' })
  disponibilidades(@Query() query: Record<string, unknown>, @UsuarioActual() actor: IdentidadAutenticada) {
    const pagina = paginar(query);
    const dia = typeof query.diaSemana === 'string' ? Number(query.diaSemana) : undefined;
    return this.planificacion.listarDisponibilidades(actor, pagina.page, pagina.pageSize, {
      idDocente: typeof query.idDocente === 'string' ? query.idDocente : undefined,
      idPeriodo: typeof query.idPeriodo === 'string' ? query.idPeriodo : undefined,
      diaSemana: Number.isInteger(dia) ? dia : undefined,
      hora: typeof query.hora === 'string' ? query.hora : undefined,
    });
  }

  @Post('disponibilidades')
  @Permisos(PERMISOS.DISPONIBILIDADES_CREAR)
  @ApiOperation({ summary: 'Registrar una franja de disponibilidad' })
  crearDisponibilidad(@Body() dto: CrearDisponibilidadDto, @UsuarioActual() actor: IdentidadAutenticada) {
    return this.planificacion.crearDisponibilidad(dto, actor.idUsuario);
  }

  @Patch('disponibilidades/:id')
  @Permisos(PERMISOS.DISPONIBILIDADES_EDITAR)
  @ApiOperation({ summary: 'Desactivar una franja de disponibilidad' })
  editarDisponibilidad(
    @Param('id') id: string,
    @Body() dto: EditarDisponibilidadDto,
    @UsuarioActual() actor: IdentidadAutenticada,
  ) {
    return this.planificacion.editarDisponibilidad(idParam(id), dto, actor.idUsuario);
  }

  @Get('requisitos-perfil')
  @Permisos(PERMISOS.PERFILES_LEER)
  @ApiOperation({ summary: 'Listar requisitos de perfil por asignatura' })
  requisitos(@Query('idAsignatura') idAsignatura?: string) {
    return this.planificacion.listarRequisitos(idAsignatura);
  }

  @Post('requisitos-perfil')
  @Permisos(PERMISOS.PERFILES_CREAR)
  @ApiOperation({ summary: 'Registrar un requisito de perfil' })
  crearRequisito(@Body() dto: CrearRequisitoDto, @UsuarioActual() actor: IdentidadAutenticada) {
    return this.planificacion.crearRequisito(dto, actor.idUsuario);
  }

  @Get('perfiles-docentes')
  @Permisos(PERMISOS.PERFILES_LEER)
  @ApiOperation({ summary: 'Listar verificación de perfiles docentes' })
  perfiles(@Query('idDocente') idDocente?: string) {
    return this.planificacion.listarPerfiles(idDocente);
  }

  @Post('perfiles-docentes')
  @Permisos(PERMISOS.PERFILES_CREAR)
  @ApiOperation({ summary: 'Registrar la verificación de un perfil' })
  crearPerfil(@Body() dto: CrearPerfilDto, @UsuarioActual() actor: IdentidadAutenticada) {
    return this.planificacion.crearPerfil(dto, actor.idUsuario);
  }

  @Patch('perfiles-docentes/:id')
  @Permisos(PERMISOS.PERFILES_EDITAR)
  @ApiOperation({ summary: 'Actualizar la verificación de un perfil' })
  editarPerfil(
    @Param('id') id: string,
    @Body() dto: EditarPerfilDto,
    @UsuarioActual() actor: IdentidadAutenticada,
  ) {
    return this.planificacion.editarPerfil(idParam(id), dto, actor.idUsuario);
  }

  @Get('reglas-carga')
  @Permisos(PERMISOS.REGLAS_LEER)
  @ApiOperation({ summary: 'Listar reglas de carga lectiva' })
  reglas(@Query('idPeriodo') idPeriodo?: string) {
    return this.planificacion.listarReglas(idPeriodo);
  }

  @Post('reglas-carga')
  @Permisos(PERMISOS.REGLAS_CREAR)
  @ApiOperation({ summary: 'Registrar una regla de carga lectiva' })
  crearRegla(@Body() dto: CrearReglaDto, @UsuarioActual() actor: IdentidadAutenticada) {
    return this.planificacion.crearRegla(dto, actor.idUsuario);
  }

  @Patch('reglas-carga/:id')
  @Permisos(PERMISOS.REGLAS_EDITAR)
  @ApiOperation({ summary: 'Actualizar o desactivar una regla de carga' })
  editarRegla(
    @Param('id') id: string,
    @Body() dto: EditarReglaDto,
    @UsuarioActual() actor: IdentidadAutenticada,
  ) {
    return this.planificacion.editarRegla(idParam(id), dto, actor.idUsuario);
  }
}
