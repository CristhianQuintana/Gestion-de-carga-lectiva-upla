import { BadRequestException, Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { Autenticado, Permisos } from '../../../shared/decorators/seguridad.decorators';
import { UsuarioActual } from '../../../shared/decorators/usuario-actual.decorator';
import { PaginacionDto } from '../../../shared/http/paginacion';
import { IdentidadAutenticada } from '../../seguridad/domain/identidad';
import { PERMISOS } from '../../seguridad/domain/permisos';
import { PropuestaService } from '../application/propuesta.service';
import { CrearPropuestaDto, DecidirVersionDto, RevisarVersionDto } from '../dto/propuesta.dto';

function paginar(query: Record<string, unknown>): PaginacionDto {
  const dto = plainToInstance(PaginacionDto, query, { enableImplicitConversion: true });
  if (validateSync(dto).length) {
    throw new BadRequestException('Los parámetros de paginación no son válidos.');
  }
  return dto;
}

@ApiTags('propuestas')
@Controller('propuestas')
export class PropuestaController {
  constructor(private readonly propuestas: PropuestaService) {}

  @Get()
  @Permisos(PERMISOS.PROPUESTAS_LEER)
  @ApiOperation({ summary: 'Bandeja de propuestas y versiones' })
  listar(@Query() query: Record<string, unknown>) {
    const pagina = paginar(query);
    return this.propuestas.listar(pagina.page, pagina.pageSize, {
      idPeriodo: typeof query.idPeriodo === 'string' ? query.idPeriodo : undefined,
      estado: typeof query.estado === 'string' ? query.estado : undefined,
    });
  }

  @Post()
  @Permisos(PERMISOS.PROPUESTAS_CREAR)
  @ApiOperation({ summary: 'Crear propuesta y su primera versión en borrador' })
  crear(@Body() dto: CrearPropuestaDto, @UsuarioActual() actor: IdentidadAutenticada) {
    return this.propuestas.crear(dto, actor);
  }

  @Get(':id')
  @Permisos(PERMISOS.PROPUESTAS_LEER)
  @ApiOperation({ summary: 'Detalle de la propuesta, con historial de versiones' })
  detalle(@Param('id') id: string) {
    return this.propuestas.detalle(id);
  }

  @Post(':id/versiones')
  @Permisos(PERMISOS.PROPUESTAS_CREAR)
  @ApiOperation({ summary: 'Abrir una versión nueva sin borrar la anterior' })
  nueva(@Param('id') id: string, @UsuarioActual() actor: IdentidadAutenticada) {
    return this.propuestas.nuevaVersion(id, actor);
  }

  @Post(':id/versiones/:idVersion/instantanea')
  @Permisos(PERMISOS.PROPUESTAS_CREAR)
  @ApiOperation({ summary: 'Volver a congelar asignaciones solo mientras la versión es borrador' })
  instantanea(
    @Param('id') id: string,
    @Param('idVersion') idVersion: string,
    @UsuarioActual() actor: IdentidadAutenticada,
  ) {
    return this.propuestas.actualizarInstantanea(id, idVersion, actor);
  }

  @Post(':id/versiones/:idVersion/enviar')
  @Permisos(PERMISOS.PROPUESTAS_ENVIAR)
  @ApiOperation({ summary: 'Enviar la versión a revisión y bloquear su edición' })
  enviar(
    @Param('id') id: string,
    @Param('idVersion') idVersion: string,
    @UsuarioActual() actor: IdentidadAutenticada,
  ) {
    return this.propuestas.enviar(id, idVersion, actor);
  }

  @Post(':id/versiones/:idVersion/revision')
  @Autenticado()
  @ApiOperation({ summary: 'Registrar dictamen conforme u observado' })
  revisar(
    @Param('id') id: string,
    @Param('idVersion') idVersion: string,
    @Body() dto: RevisarVersionDto,
    @UsuarioActual() actor: IdentidadAutenticada,
  ) {
    return this.propuestas.revisar(id, idVersion, dto, actor);
  }

  @Post(':id/versiones/:idVersion/decision')
  @Autenticado()
  @ApiOperation({ summary: 'Aprobar o rechazar solo la versión revisada. El actor sale de la sesión.' })
  decidir(
    @Param('id') id: string,
    @Param('idVersion') idVersion: string,
    @Body() dto: DecidirVersionDto,
    @UsuarioActual() actor: IdentidadAutenticada,
  ) {
    return this.propuestas.decidir(id, idVersion, dto, actor);
  }
}
