import { Module } from '@nestjs/common';
import { AuditoriaModule } from '../auditoria/auditoria.module';
import { CatalogosService } from './application/catalogos.service';
import { CatalogosController } from './presentation/catalogos.controller';

@Module({
  imports: [AuditoriaModule],
  controllers: [CatalogosController],
  providers: [CatalogosService],
})
export class CatalogosModule {}
