import { BadRequestException, Body, Controller, ForbiddenException, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { Permisos, PermisosAlguno } from '../../../shared/decorators/seguridad.decorators';
import { UsuarioActual } from '../../../shared/decorators/usuario-actual.decorator';
import { PaginacionDto } from '../../../shared/http/paginacion';
import { IdentidadAutenticada } from '../../seguridad/domain/identidad';
import { PERMISOS } from '../../seguridad/domain/permisos';
import { AsignacionService } from '../application/asignacion.service';
import { CrearAsignacionDto, DesactivarAsignacionDto } from '../dto/asignacion.dto';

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

@ApiTags('asignacion')
@Controller('asignaciones')
export class AsignacionController {
  constructor(private readonly asignaciones: AsignacionService) {}

  @Get('cobertura')
  @Permisos(PERMISOS.ASIGNACIONES_LEER)
  @ApiOperation({ summary: 'Cobertura de horas por componente, sin doble contabilización' })
  cobertura(@Query('idPeriodo') idPeriodo: string) {
    if (!idPeriodo) {
      throw new BadRequestException('Indique el periodo.');
    }
    return this.asignaciones.cobertura(idPeriodo);
  }

  @Get()
  @PermisosAlguno(PERMISOS.ASIGNACIONES_LEER, PERMISOS.ASIGNACIONES_PROPIA)
  @ApiOperation({ summary: 'Listar asignaciones de carga' })
  listar(@Query() query: Record<string, unknown>, @UsuarioActual() actor: IdentidadAutenticada) {
    const pagina = paginar(query);
    return this.asignaciones.listar(actor, pagina.page, pagina.pageSize, {
      idPeriodo: typeof query.idPeriodo === 'string' ? query.idPeriodo : undefined,
      idDocente: typeof query.idDocente === 'string' ? query.idDocente : undefined,
      idSeccion: typeof query.idSeccion === 'string' ? query.idSeccion : undefined,
    });
  }

  @Post('evaluar')
  @Permisos(PERMISOS.ASIGNACIONES_CREAR)
  @ApiOperation({ summary: 'Calcular horas y alertas sin guardar la asignación' })
  evaluar(@Body() dto: CrearAsignacionDto, @UsuarioActual() actor: IdentidadAutenticada) {
    const excepciones = actor.permisos.includes(PERMISOS.ASIGNACIONES_EXCEPTUAR)
      ? (dto.excepciones ?? []).map((excepcion) => excepcion.tipo)
      : [];
    if (dto.excepciones?.length && !actor.permisos.includes(PERMISOS.ASIGNACIONES_EXCEPTUAR)) {
      throw new ForbiddenException('Solo un perfil autorizado puede justificar una excepción.');
    }
    return this.asignaciones.evaluar(dto, excepciones);
  }

  @Post()
  @Permisos(PERMISOS.ASIGNACIONES_CREAR)
  @ApiOperation({ summary: 'Confirmar una asignación con las horas calculadas en el servidor' })
  crear(@Body() dto: CrearAsignacionDto, @UsuarioActual() actor: IdentidadAutenticada) {
    return this.asignaciones.crear(dto, actor);
  }

  @Patch(':id')
  @Permisos(PERMISOS.ASIGNACIONES_EDITAR)
  @ApiOperation({ summary: 'Desactivar una asignación sin borrar su historial' })
  desactivar(
    @Param('id') id: string,
    @Body() _dto: DesactivarAsignacionDto,
    @UsuarioActual() actor: IdentidadAutenticada,
  ) {
    return this.asignaciones.desactivar(idParam(id), actor.idUsuario);
  }
}
