import { Module } from '@nestjs/common';
import { AuditoriaModule } from '../auditoria/auditoria.module';
import { EvaluacionService } from './application/evaluacion.service';
import { PropuestaService } from './application/propuesta.service';
import { ReporteService } from './application/reporte.service';
import { EvaluacionController, ReporteController } from './presentation/reporte.controller';
import { PropuestaController } from './presentation/propuesta.controller';

@Module({
  imports: [AuditoriaModule],
  controllers: [PropuestaController, ReporteController, EvaluacionController],
  providers: [PropuestaService, ReporteService, EvaluacionService],
})
export class PropuestaModule {}
