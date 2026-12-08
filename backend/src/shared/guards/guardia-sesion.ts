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
    const bearerHeader = request.header('authorization');
    const tokenBearer =
      bearerHeader && /^Bearer\s+/i.test(bearerHeader)
        ? bearerHeader.replace(/^Bearer\s+/i, '').trim()
        : undefined;
    const tokenCookie = request.cookies?.[COOKIE_SESION] as string | undefined;
    // Preferir Bearer: en Render las cookies cross-site pueden ser viejas/revocadas y bloqueaban la sesión.
    const candidatos = [tokenBearer, tokenCookie].filter((valor): valor is string => Boolean(valor));
    if (candidatos.length === 0) {
      throw new UnauthorizedException('Su sesión expiró. Vuelva a iniciar sesión.');
    }

    const ahora = new Date();
    let sesion: Awaited<ReturnType<typeof this.cargarSesion>> | null = null;
    for (const token of candidatos) {
      const candidata = await this.cargarSesion(token);
      if (candidata && !candidata.revocadaEn && candidata.expiraEn > ahora && candidata.usuario.estado) {
        sesion = candidata;
        break;
      }
    }
    if (!sesion) {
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

  private cargarSesion(token: string) {
    return this.prisma.sesion.findUnique({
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
  }
}
