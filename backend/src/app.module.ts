import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { validarEntorno } from './config/validar-entorno';
import { PrismaModule } from './shared/prisma/prisma.module';
import { GuardiaCsrf } from './shared/guards/guardia-csrf';
import { GuardiaPermisos } from './shared/guards/guardia-permisos';
import { GuardiaSesion } from './shared/guards/guardia-sesion';
import { SaludController } from './shared/salud.controller';
import { AuditoriaModule } from './modules/auditoria/auditoria.module';
import { SeguridadModule } from './modules/seguridad/seguridad.module';
import { UsuariosModule } from './modules/usuarios/usuarios.module';
import { CatalogosModule } from './modules/catalogos/catalogos.module';
import { PanelModule } from './modules/panel/panel.module';
import { PlanificacionModule } from './modules/planificacion/planificacion.module';
import { AsignacionModule } from './modules/asignacion/asignacion.module';
import { PropuestaModule } from './modules/propuesta/propuesta.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validarEntorno }),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 120 }]),
    PrismaModule,
    AuditoriaModule,
    SeguridadModule,
    UsuariosModule,
    CatalogosModule,
    PanelModule,
    PlanificacionModule,
    AsignacionModule,
    PropuestaModule,
  ],
  controllers: [SaludController],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: GuardiaSesion },
    { provide: APP_GUARD, useClass: GuardiaCsrf },
    { provide: APP_GUARD, useClass: GuardiaPermisos },
  ],
})
export class AppModule {}
