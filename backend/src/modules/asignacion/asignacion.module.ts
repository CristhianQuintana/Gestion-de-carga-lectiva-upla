import { Module } from '@nestjs/common';
import { AuditoriaModule } from '../auditoria/auditoria.module';
import { AsignacionService } from './application/asignacion.service';
import { AsignacionController } from './presentation/asignacion.controller';

@Module({
  imports: [AuditoriaModule],
  controllers: [AsignacionController],
  providers: [AsignacionService],
})
export class AsignacionModule {}
