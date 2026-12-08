import { BadRequestException, Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { Permisos, PermisosAlguno } from '../../../shared/decorators/seguridad.decorators';
import { UsuarioActual } from '../../../shared/decorators/usuario-actual.decorator';
import { PaginacionDto } from '../../../shared/http/paginacion';
import { IdentidadAutenticada } from '../../seguridad/domain/identidad';
import { PERMISOS } from '../../seguridad/domain/permisos';
import { CatalogosService } from '../application/catalogos.service';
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

@ApiTags('catalogos')
@Controller()
export class CatalogosController {
  constructor(private readonly catalogos: CatalogosService) {}

  @Get('periodos')
  @PermisosAlguno(
    PERMISOS.PERIODOS_LEER,
    PERMISOS.ASIGNACIONES_PROPIA,
    PERMISOS.DISPONIBILIDADES_PROPIA,
  )
  @ApiOperation({ summary: 'Listar periodos académicos' })
  periodos(@Query() query: Record<string, unknown>) {
    const pagina = paginar(query);
    return this.catalogos.listarPeriodos(pagina.page, pagina.pageSize, pagina.q);
  }

  @Post('periodos')
  @Permisos(PERMISOS.PERIODOS_CREAR)
  @ApiOperation({ summary: 'Registrar un periodo académico' })
  crearPeriodo(@Body() dto: CrearPeriodoDto, @UsuarioActual() actor: IdentidadAutenticada) {
    return this.catalogos.crearPeriodo(dto, actor.idUsuario);
  }

  @Patch('periodos/:id')
  @Permisos(PERMISOS.PERIODOS_EDITAR)
  @ApiOperation({ summary: 'Actualizar un periodo académico' })
  editarPeriodo(
    @Param('id') id: string,
    @Body() dto: EditarPeriodoDto,
    @UsuarioActual() actor: IdentidadAutenticada,
  ) {
    return this.catalogos.editarPeriodo(idParam(id), dto, actor.idUsuario);
  }

  @Get('ciclos')
  @Permisos(PERMISOS.CICLOS_LEER)
  @ApiOperation({ summary: 'Listar ciclos académicos' })
  ciclos(@Query() query: Record<string, unknown>) {
    const pagina = paginar(query);
    return this.catalogos.listarCiclos(pagina.page, pagina.pageSize, pagina.q);
  }

  @Post('ciclos')
  @Permisos(PERMISOS.CICLOS_CREAR)
  @ApiOperation({ summary: 'Registrar un ciclo académico' })
  crearCiclo(@Body() dto: CrearCicloDto, @UsuarioActual() actor: IdentidadAutenticada) {
    return this.catalogos.crearCiclo(dto, actor.idUsuario);
  }

  @Patch('ciclos/:id')
  @Permisos(PERMISOS.CICLOS_EDITAR)
  @ApiOperation({ summary: 'Actualizar o desactivar un ciclo' })
  editarCiclo(
    @Param('id') id: string,
    @Body() dto: EditarCicloDto,
    @UsuarioActual() actor: IdentidadAutenticada,
  ) {
    return this.catalogos.editarCiclo(idParam(id), dto, actor.idUsuario);
  }

  @Get('asignaturas')
  @Permisos(PERMISOS.ASIGNATURAS_LEER)
  @ApiOperation({ summary: 'Listar asignaturas' })
  asignaturas(@Query() query: Record<string, unknown>) {
    const pagina = paginar(query);
    return this.catalogos.listarAsignaturas(
      pagina.page,
      pagina.pageSize,
      pagina.q,
      typeof query.idCiclo === 'string' ? query.idCiclo : undefined,
    );
  }

  @Post('asignaturas')
  @Permisos(PERMISOS.ASIGNATURAS_CREAR)
  @ApiOperation({ summary: 'Registrar una asignatura' })
  crearAsignatura(@Body() dto: CrearAsignaturaDto, @UsuarioActual() actor: IdentidadAutenticada) {
    return this.catalogos.crearAsignatura(dto, actor.idUsuario);
  }

  @Patch('asignaturas/:id')
  @Permisos(PERMISOS.ASIGNATURAS_EDITAR)
  @ApiOperation({ summary: 'Actualizar o desactivar una asignatura' })
  editarAsignatura(
    @Param('id') id: string,
    @Body() dto: EditarAsignaturaDto,
    @UsuarioActual() actor: IdentidadAutenticada,
  ) {
    return this.catalogos.editarAsignatura(idParam(id), dto, actor.idUsuario);
  }

  @Get('tipos-dedicacion')
  @Permisos(PERMISOS.DEDICACIONES_LEER)
  @ApiOperation({ summary: 'Listar tipos de dedicación sin topes normativos' })
  dedicaciones() {
    return this.catalogos.listarDedicaciones();
  }

  @Get('docentes')
  @Permisos(PERMISOS.DOCENTES_LEER)
  @ApiOperation({ summary: 'Listar el padrón docente' })
  docentes(@Query() query: Record<string, unknown>) {
    const pagina = paginar(query);
    return this.catalogos.listarDocentes(pagina.page, pagina.pageSize, pagina.q);
  }

  @Post('docentes')
  @Permisos(PERMISOS.DOCENTES_CREAR)
  @ApiOperation({ summary: 'Registrar un docente' })
  crearDocente(@Body() dto: CrearDocenteDto, @UsuarioActual() actor: IdentidadAutenticada) {
    return this.catalogos.crearDocente(dto, actor.idUsuario);
  }

  @Patch('docentes/:id')
  @Permisos(PERMISOS.DOCENTES_EDITAR)
  @ApiOperation({ summary: 'Actualizar o desactivar un docente' })
  editarDocente(
    @Param('id') id: string,
    @Body() dto: EditarDocenteDto,
    @UsuarioActual() actor: IdentidadAutenticada,
  ) {
    return this.catalogos.editarDocente(idParam(id), dto, actor.idUsuario);
  }

  @Get('secciones')
  @Permisos(PERMISOS.SECCIONES_LEER)
  @ApiOperation({ summary: 'Listar secciones por asignatura y periodo' })
  secciones(@Query() query: Record<string, unknown>) {
    const pagina = paginar(query);
    return this.catalogos.listarSecciones(
      pagina.page,
      pagina.pageSize,
      pagina.q,
      typeof query.idPeriodo === 'string' ? query.idPeriodo : undefined,
    );
  }

  @Post('secciones')
  @Permisos(PERMISOS.SECCIONES_CREAR)
  @ApiOperation({ summary: 'Registrar una sección sin códigos duplicados' })
  crearSeccion(@Body() dto: CrearSeccionDto, @UsuarioActual() actor: IdentidadAutenticada) {
    return this.catalogos.crearSeccion(dto, actor.idUsuario);
  }

  @Patch('secciones/:id')
  @Permisos(PERMISOS.SECCIONES_EDITAR)
  @ApiOperation({ summary: 'Actualizar o desactivar una sección' })
  editarSeccion(
    @Param('id') id: string,
    @Body() dto: EditarSeccionDto,
    @UsuarioActual() actor: IdentidadAutenticada,
  ) {
    return this.catalogos.editarSeccion(idParam(id), dto, actor.idUsuario);
  }

  @Get('componentes')
  @Permisos(PERMISOS.COMPONENTES_LEER)
  @ApiOperation({ summary: 'Listar componentes de teoría y práctica' })
  componentes(@Query() query: Record<string, unknown>) {
    const pagina = paginar(query);
    return this.catalogos.listarComponentes(
      pagina.page,
      pagina.pageSize,
      typeof query.idSeccion === 'string' ? query.idSeccion : undefined,
    );
  }

  @Post('componentes')
  @Permisos(PERMISOS.COMPONENTES_CREAR)
  @ApiOperation({ summary: 'Registrar un componente de sección' })
  crearComponente(@Body() dto: CrearComponenteDto, @UsuarioActual() actor: IdentidadAutenticada) {
    return this.catalogos.crearComponente(dto, actor.idUsuario);
  }

  @Patch('componentes/:id')
  @Permisos(PERMISOS.COMPONENTES_EDITAR)
  @ApiOperation({ summary: 'Actualizar o desactivar un componente' })
  editarComponente(
    @Param('id') id: string,
    @Body() dto: EditarComponenteDto,
    @UsuarioActual() actor: IdentidadAutenticada,
  ) {
    return this.catalogos.editarComponente(idParam(id), dto, actor.idUsuario);
  }
}
