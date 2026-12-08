import { Module } from '@nestjs/common';
import { AuditoriaModule } from '../auditoria/auditoria.module';
import { PlanificacionService } from './application/planificacion.service';
import { PlanificacionController } from './presentation/planificacion.controller';

@Module({
  imports: [AuditoriaModule],
  controllers: [PlanificacionController],
  providers: [PlanificacionService],
})
export class PlanificacionModule {}
