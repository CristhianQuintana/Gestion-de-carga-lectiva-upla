import { Module } from '@nestjs/common';
import { AuditoriaModule } from '../auditoria/auditoria.module';
import { SeguridadModule } from '../seguridad/seguridad.module';
import { UsuariosService } from './application/usuarios.service';
import { UsuariosController } from './presentation/usuarios.controller';

@Module({
  imports: [AuditoriaModule, SeguridadModule],
  controllers: [UsuariosController],
  providers: [UsuariosService],
})
export class UsuariosModule {}
