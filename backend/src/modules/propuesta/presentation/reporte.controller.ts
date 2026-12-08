import { BadRequestException, Body, Controller, Get, Header, Post, Query, StreamableFile } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Permisos } from '../../../shared/decorators/seguridad.decorators';
import { UsuarioActual } from '../../../shared/decorators/usuario-actual.decorator';
import { IdentidadAutenticada } from '../../seguridad/domain/identidad';
import { PERMISOS } from '../../seguridad/domain/permisos';
import { EvaluacionService } from '../application/evaluacion.service';
import { ReporteService } from '../application/reporte.service';
import { CapturarEvaluacionDto } from '../dto/propuesta.dto';

@ApiTags('reportes')
@Controller('reportes')
export class ReporteController {
  constructor(private readonly reportes: ReporteService) {}

  @Get('cobertura')
  @Permisos(PERMISOS.REPORTES_LEER)
  @ApiOperation({ summary: 'Cobertura de una versión congelada' })
  cobertura(@Query('idVersion') idVersion?: string) {
    if (!idVersion) {
      throw new BadRequestException('Indique la versión. El reporte no mezcla datos vivos con una propuesta.');
    }
    return this.reportes.cobertura(idVersion);
  }

  @Get('carga-docente')
  @Permisos(PERMISOS.REPORTES_LEER)
  @ApiOperation({ summary: 'Carga docente de una versión congelada' })
  carga(@Query('idVersion') idVersion?: string) {
    if (!idVersion) {
      throw new BadRequestException('Indique la versión. El reporte no mezcla datos vivos con una propuesta.');
    }
    return this.reportes.cargaDocente(idVersion);
  }

  @Get('exportar')
  @Permisos(PERMISOS.REPORTES_EXPORTAR)
  @Header('Cache-Control', 'no-store')
  @ApiOperation({ summary: 'Exportar CSV o PDF de la versión indicada' })
  exportar(
    @Query('idVersion') idVersion: string,
    @Query('formato') formato: string,
    @UsuarioActual() actor: IdentidadAutenticada,
  ): Promise<StreamableFile> {
    if (!idVersion || (formato !== 'csv' && formato !== 'pdf')) {
      throw new BadRequestException('Indique la versión y el formato csv o pdf.');
    }
    return this.reportes.exportar(idVersion, formato, actor);
  }
}

@ApiTags('evaluacion')
@Controller('evaluacion')
export class EvaluacionController {
  constructor(private readonly evaluacion: EvaluacionService) {}

  @Get('indicadores')
  @Permisos(PERMISOS.EVALUACION_LEER)
  @ApiOperation({ summary: 'Indicadores operativos y capturas separadas por fase' })
  indicadores(@Query('idPeriodo') idPeriodo?: string) {
    if (!idPeriodo) {
      throw new BadRequestException('Indique el periodo.');
    }
    return this.evaluacion.indicadores(idPeriodo);
  }

  @Post('capturas')
  @Permisos(PERMISOS.EVALUACION_CAPTURAR)
  @ApiOperation({ summary: 'Conservar una captura pretest o postest sin mezclar la otra fase' })
  capturar(@Body() dto: CapturarEvaluacionDto, @UsuarioActual() actor: IdentidadAutenticada) {
    return this.evaluacion.capturar(dto, actor);
  }

  @Get('evidencia')
  @Permisos(PERMISOS.REPORTES_EXPORTAR)
  @Header('Cache-Control', 'no-store')
  @ApiOperation({ summary: 'Exportar la evidencia de una sola fase' })
  evidencia(@Query('fase') fase?: string, @Query('idPeriodo') idPeriodo?: string) {
    if (!fase || !idPeriodo) {
      throw new BadRequestException('Indique la fase y el periodo. No se exportan pretest y postest juntos.');
    }
    return this.evaluacion.evidencia(fase, idPeriodo);
  }
}
