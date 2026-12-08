import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { IS_PUBLIC_KEY, SKIP_CSRF_KEY } from '../decorators/seguridad.decorators';
import { COOKIE_CSRF } from '../../modules/seguridad/domain/identidad';
import { tokensCoinciden } from '../../modules/seguridad/domain/credenciales';

const METODOS_SEGUROS = new Set(['GET', 'HEAD', 'OPTIONS']);

@Injectable()
export class GuardiaCsrf implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    if (METODOS_SEGUROS.has(request.method)) {
      return true;
    }

    const esPublico = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    const omitir = this.reflector.getAllAndOverride<boolean>(SKIP_CSRF_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (esPublico || omitir) {
      return true;
    }

    // Autenticación Bearer (SPA cross-site): el token no se envía automáticamente como cookie.
    const authorization = request.header('authorization');
    if (authorization && /^Bearer\s+\S+/i.test(authorization)) {
      return true;
    }

    const cookie = request.cookies?.[COOKIE_CSRF] as string | undefined;
    const encabezado = request.header('x-csrf-token');
    if (!cookie || !encabezado || !tokensCoinciden(encabezado, cookie)) {
      throw new ForbiddenException('La solicitud no supera la verificación CSRF.');
    }
    return true;
  }
}
