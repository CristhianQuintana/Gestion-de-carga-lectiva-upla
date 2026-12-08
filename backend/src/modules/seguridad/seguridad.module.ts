import { Module, OnModuleInit } from '@nestjs/common';
import { AuditoriaModule } from '../auditoria/auditoria.module';
import { LimitadorIntentos } from './domain/credenciales';
import { AutenticacionService } from './application/autenticacion.service';
import { AutenticacionController } from './presentation/autenticacion.controller';
import { GuardiaCsrf } from '../../shared/guards/guardia-csrf';
import { GuardiaPermisos } from '../../shared/guards/guardia-permisos';
import { GuardiaSesion } from '../../shared/guards/guardia-sesion';

@Module({
  imports: [AuditoriaModule],
  controllers: [AutenticacionController],
  providers: [
    AutenticacionService,
    GuardiaSesion,
    GuardiaPermisos,
    GuardiaCsrf,
    { provide: LimitadorIntentos, useFactory: () => new LimitadorIntentos() },
  ],
  exports: [AutenticacionService, GuardiaSesion, GuardiaPermisos, GuardiaCsrf],
})
export class SeguridadModule implements OnModuleInit {
  constructor(private readonly autenticacion: AutenticacionService) {}

  async onModuleInit(): Promise<void> {
    await this.autenticacion.preparar();
  }
}
