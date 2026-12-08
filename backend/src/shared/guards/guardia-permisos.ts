import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import {
  IS_AUTH_ONLY_KEY,
  IS_PUBLIC_KEY,
  PERMISOS_ALGUNO_KEY,
  PERMISOS_KEY,
} from '../decorators/seguridad.decorators';
import { IdentidadAutenticada } from '../../modules/seguridad/domain/identidad';
import { tieneTodos } from '../../modules/seguridad/domain/permisos';

@Injectable()
export class GuardiaPermisos implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const esPublico = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (esPublico) {
      return true;
    }

    const soloAutenticado = this.reflector.getAllAndOverride<boolean>(IS_AUTH_ONLY_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (soloAutenticado) {
      return true;
    }

    const request = context.switchToHttp().getRequest<Request & { user?: IdentidadAutenticada }>();
    const alguno = this.reflector.getAllAndOverride<string[]>(PERMISOS_ALGUNO_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (alguno?.length) {
      if (!request.user || !alguno.some((permiso) => request.user?.permisos.includes(permiso))) {
        throw new ForbiddenException('No tiene permiso para esta operación.');
      }
      return true;
    }

    const requeridos = this.reflector.getAllAndOverride<string[]>(PERMISOS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!requeridos?.length || !request.user || !tieneTodos(request.user.permisos, requeridos)) {
      throw new ForbiddenException('No tiene permiso para esta operación.');
    }
    return true;
  }
}
