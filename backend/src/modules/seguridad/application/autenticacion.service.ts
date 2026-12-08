import { HttpException, HttpStatus, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { compare, hash } from 'bcryptjs';
import { Response } from 'express';
import { PrismaService } from '../../../shared/prisma/prisma.service';
import { AuditoriaService } from '../../auditoria/application/auditoria.service';
import {
  LimitadorIntentos,
  generarTokenOpaco,
  hashToken,
  normalizarCorreo,
} from '../domain/credenciales';
import { COOKIE_CSRF, COOKIE_SESION, IdentidadAutenticada } from '../domain/identidad';

const MENSAJE_CREDENCIALES = 'Credenciales inválidas.';

@Injectable()
export class AutenticacionService {
  private hashFicticio = '';

  constructor(
    private readonly prisma: PrismaService,
    private readonly auditoria: AuditoriaService,
    private readonly config: ConfigService,
    private readonly limitador: LimitadorIntentos,
  ) {}

  async preparar(): Promise<void> {
    this.hashFicticio = await hash('credencial-ficticia-no-usable', 12);
  }

  async login(
    correoEntrada: string,
    contrasena: string,
    ip: string,
    userAgent: string | undefined,
    respuesta: Response,
  ) {
    const correo = normalizarCorreo(correoEntrada);
    const clave = this.limitador.clave(ip || 'desconocida', correo);
    if (this.limitador.estaBloqueado(clave)) {
      throw new HttpException(
        'Demasiados intentos. Intente más tarde.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    const usuario = await this.prisma.usuario.findUnique({
      where: { correo },
      include: {
        roles: {
          include: {
            rol: { include: { permisos: { include: { permiso: true } } } },
          },
        },
      },
    });

    const hashComparar = usuario?.contrasenaHash ?? this.hashFicticio;
    const coincide = await compare(contrasena, hashComparar);
    if (!usuario || !usuario.estado || !coincide) {
      this.limitador.registrarFallo(clave);
      await this.auditoria.registrar({
        idUsuario: usuario?.idUsuario ?? null,
        entidad: 'sesion',
        referenciaId: usuario?.idUsuario ?? 0n,
        accion: 'LOGIN_FALLIDO',
        detalle: { correo },
      });
      throw new UnauthorizedException(MENSAJE_CREDENCIALES);
    }

    this.limitador.reiniciar(clave);
    const token = generarTokenOpaco();
    const csrf = generarTokenOpaco();
    const ttlMinutos = Number(this.config.get('SESSION_TTL_MINUTES') ?? 30);
    const expiraEn = new Date(Date.now() + ttlMinutos * 60 * 1000);
    await this.prisma.sesion.create({
      data: {
        idUsuario: usuario.idUsuario,
        tokenHash: hashToken(token),
        expiraEn,
        ip: ip?.slice(0, 64),
        userAgent: userAgent?.slice(0, 300),
      },
    });
    await this.prisma.usuario.update({
      where: { idUsuario: usuario.idUsuario },
      data: { ultimoAcceso: new Date() },
    });
    this.escribirCookies(respuesta, token, csrf, ttlMinutos);
    await this.auditoria.registrar({
      idUsuario: usuario.idUsuario,
      entidad: 'sesion',
      referenciaId: usuario.idUsuario,
      accion: 'LOGIN',
    });
    // sessionToken se expone para clientes cross-site donde el navegador bloquea cookies de terceros.
    return { ...this.perfil(usuario), csrfToken: csrf, sessionToken: token };
  }

  async logout(identidad: IdentidadAutenticada | undefined, respuesta: Response): Promise<void> {
    if (identidad) {
      await this.prisma.sesion.update({
        where: { idSesion: identidad.idSesion },
        data: { revocadaEn: new Date() },
      });
      await this.auditoria.registrar({
        idUsuario: identidad.idUsuario,
        entidad: 'sesion',
        referenciaId: identidad.idSesion,
        accion: 'LOGOUT',
      });
    }
    this.limpiarCookies(respuesta);
  }

  perfilDesdeIdentidad(identidad: IdentidadAutenticada, csrfToken?: string) {
    return {
      idUsuario: identidad.idUsuario.toString(),
      correo: identidad.correo,
      nombres: identidad.nombres,
      apellidos: identidad.apellidos,
      roles: identidad.roles,
      permisos: identidad.permisos,
      ...(csrfToken ? { csrfToken } : {}),
    };
  }

  private perfil(usuario: {
    idUsuario: bigint;
    correo: string;
    nombres: string;
    apellidos: string;
    roles: {
      rol: { estado: boolean; nombre: string; permisos: { permiso: { nombre: string } }[] };
    }[];
  }) {
    const roles = usuario.roles.filter((item) => item.rol.estado).map((item) => item.rol.nombre);
    const permisos = [
      ...new Set(
        usuario.roles
          .filter((item) => item.rol.estado)
          .flatMap((item) => item.rol.permisos.map((permiso) => permiso.permiso.nombre)),
      ),
    ];
    return {
      idUsuario: usuario.idUsuario.toString(),
      correo: usuario.correo,
      nombres: usuario.nombres,
      apellidos: usuario.apellidos,
      roles,
      permisos,
    };
  }

  private opcionesCookie(secure: boolean, ttlMinutos?: number) {
    // Frontend y API viven en subdominios distintos de onrender.com (sitios separados
    // por la Public Suffix List): hace falta SameSite=None; Secure y Partitioned (CHIPS).
    const sameSite = secure ? ('none' as const) : ('lax' as const);
    return {
      secure,
      sameSite,
      path: '/',
      ...(secure ? { partitioned: true } : {}),
      ...(ttlMinutos != null ? { maxAge: ttlMinutos * 60 * 1000 } : {}),
    };
  }

  private escribirCookies(respuesta: Response, token: string, csrf: string, ttlMinutos: number) {
    const secure = this.config.get<string>('COOKIE_SECURE') === 'true';
    const base = this.opcionesCookie(secure, ttlMinutos);
    respuesta.cookie(COOKIE_SESION, token, { ...base, httpOnly: true });
    respuesta.cookie(COOKIE_CSRF, csrf, { ...base, httpOnly: false });
  }

  private limpiarCookies(respuesta: Response) {
    const secure = this.config.get<string>('COOKIE_SECURE') === 'true';
    const base = this.opcionesCookie(secure);
    respuesta.clearCookie(COOKIE_SESION, { ...base, httpOnly: true });
    respuesta.clearCookie(COOKIE_CSRF, { ...base, httpOnly: false });
  }

  async revocarSesiones(idUsuario: bigint): Promise<void> {
    await this.prisma.sesion.updateMany({
      where: { idUsuario, revocadaEn: null },
      data: { revocadaEn: new Date() },
    });
  }
}
