import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { PrismaService } from '../prisma/prisma.service';
import { IS_PUBLIC_KEY } from '../decorators/seguridad.decorators';
import { hashToken } from '../../modules/seguridad/domain/credenciales';
import {
  COOKIE_SESION,
  IdentidadAutenticada,
} from '../../modules/seguridad/domain/identidad';

@Injectable()
export class GuardiaSesion implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const esPublico = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (esPublico) {
      return true;
    }

    const request = context.switchToHttp().getRequest<Request & { user?: IdentidadAutenticada }>();
    const bearer = request.header('authorization');
    const tokenBearer =
      bearer && /^Bearer\s+/i.test(bearer) ? bearer.replace(/^Bearer\s+/i, '').trim() : undefined;
    const token =
      (request.cookies?.[COOKIE_SESION] as string | undefined) ||
      (tokenBearer && tokenBearer.length > 0 ? tokenBearer : undefined);
    if (!token) {
      throw new UnauthorizedException('Su sesión expiró. Vuelva a iniciar sesión.');
    }

    const sesion = await this.prisma.sesion.findUnique({
      where: { tokenHash: hashToken(token) },
      include: {
        usuario: {
          include: {
            roles: {
              include: {
                rol: {
                  include: {
                    permisos: { include: { permiso: true } },
                  },
                },
              },
            },
          },
        },
      },
    });

    const ahora = new Date();
    if (!sesion || sesion.revocadaEn || sesion.expiraEn <= ahora || !sesion.usuario.estado) {
      throw new UnauthorizedException('Su sesión expiró. Vuelva a iniciar sesión.');
    }

    const ttlMinutos = Number(this.config.get('SESSION_TTL_MINUTES') ?? 30);
    const mitad = (ttlMinutos * 60 * 1000) / 2;
    if (sesion.expiraEn.getTime() - ahora.getTime() < mitad) {
      await this.prisma.sesion.update({
        where: { idSesion: sesion.idSesion },
        data: { expiraEn: new Date(ahora.getTime() + ttlMinutos * 60 * 1000) },
      });
    }

    const roles = sesion.usuario.roles
      .filter((asignacion) => asignacion.rol.estado)
      .map((asignacion) => asignacion.rol.nombre);
    const permisos = [
      ...new Set(
        sesion.usuario.roles
          .filter((asignacion) => asignacion.rol.estado)
          .flatMap((asignacion) => asignacion.rol.permisos.map((item) => item.permiso.nombre)),
      ),
    ];

    request.user = {
      idUsuario: sesion.usuario.idUsuario,
      idSesion: sesion.idSesion,
      correo: sesion.usuario.correo,
      nombres: sesion.usuario.nombres,
      apellidos: sesion.usuario.apellidos,
      roles,
      permisos,
    };
    return true;
  }
}
