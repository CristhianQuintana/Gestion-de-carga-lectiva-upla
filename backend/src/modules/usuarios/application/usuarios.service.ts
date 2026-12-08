import { BadRequestException, Injectable } from '@nestjs/common';
import { hash } from 'bcryptjs';
import { PrismaService } from '../../../shared/prisma/prisma.service';
import { ReglaNegocioError } from '../../../shared/filters/filtro-excepciones';
import { metaPaginacion, saltar } from '../../../shared/http/paginacion';
import { AuditoriaService } from '../../auditoria/application/auditoria.service';
import { AutenticacionService } from '../../seguridad/application/autenticacion.service';
import {
  contrasenaCumplePolitica,
  mensajePoliticaContrasena,
  normalizarCorreo,
} from '../../seguridad/domain/credenciales';
import { CambiarContrasenaDto, CambiarEstadoDto, CrearUsuarioDto, EditarUsuarioDto } from '../dto/usuario.dto';

const seleccion = {
  idUsuario: true,
  nombres: true,
  apellidos: true,
  correo: true,
  estado: true,
  ultimoAcceso: true,
  creadoEn: true,
  roles: { include: { rol: true } },
} as const;

@Injectable()
export class UsuariosService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditoria: AuditoriaService,
    private readonly autenticacion: AutenticacionService,
  ) {}

  async listar(page: number, pageSize: number, q?: string) {
    const where = q
      ? {
          OR: [
            { correo: { contains: q, mode: 'insensitive' as const } },
            { nombres: { contains: q, mode: 'insensitive' as const } },
            { apellidos: { contains: q, mode: 'insensitive' as const } },
          ],
        }
      : {};
    const [total, filas] = await this.prisma.$transaction([
      this.prisma.usuario.count({ where }),
      this.prisma.usuario.findMany({
        where,
        orderBy: { apellidos: 'asc' },
        skip: saltar(page, pageSize),
        take: pageSize,
        select: seleccion,
      }),
    ]);
    return { data: filas.map(mapearUsuario), meta: metaPaginacion(total, page, pageSize) };
  }

  async crear(dto: CrearUsuarioDto, actorId: bigint) {
    if (!contrasenaCumplePolitica(dto.contrasena)) {
      throw new ReglaNegocioError(mensajePoliticaContrasena());
    }
    const roles = await this.rolesPorNombre(dto.roles);
    const usuario = await this.prisma.usuario.create({
      data: {
        nombres: dto.nombres.trim(),
        apellidos: dto.apellidos.trim(),
        correo: normalizarCorreo(dto.correo),
        contrasenaHash: await hash(dto.contrasena, 12),
        roles: {
          create: roles.map((rol) => ({ idRol: rol.idRol })),
        },
      },
      select: seleccion,
    });
    await this.auditoria.registrar({
      idUsuario: actorId,
      entidad: 'usuario',
      referenciaId: usuario.idUsuario,
      accion: 'CREAR',
      detalle: { correo: usuario.correo, roles: dto.roles },
    });
    return mapearUsuario(usuario);
  }

  async editar(id: bigint, dto: EditarUsuarioDto, actorId: bigint) {
    await this.exigirUsuario(id);
    const roles = dto.roles ? await this.rolesPorNombre(dto.roles) : null;
    if (roles && !(await this.conservaAdministrador(id, dto.roles ?? []))) {
      throw new ReglaNegocioError('Debe permanecer al menos un administrador activo.');
    }
    const usuario = await this.prisma.$transaction(async (tx) => {
      if (roles) {
        await tx.usuarioRol.deleteMany({ where: { idUsuario: id } });
        await tx.usuarioRol.createMany({
          data: roles.map((rol) => ({ idUsuario: id, idRol: rol.idRol })),
        });
      }
      return tx.usuario.update({
        where: { idUsuario: id },
        data: {
          nombres: dto.nombres?.trim(),
          apellidos: dto.apellidos?.trim(),
          correo: dto.correo ? normalizarCorreo(dto.correo) : undefined,
        },
        select: seleccion,
      });
    });
    await this.auditoria.registrar({
      idUsuario: actorId,
      entidad: 'usuario',
      referenciaId: id,
      accion: 'EDITAR',
      detalle: { correo: usuario.correo, roles: dto.roles },
    });
    return mapearUsuario(usuario);
  }

  async cambiarEstado(id: bigint, dto: CambiarEstadoDto, actorId: bigint) {
    if (id === actorId && !dto.estado) {
      throw new ReglaNegocioError('No puede desactivar su propia cuenta.');
    }
    const actual = await this.exigirUsuario(id);
    if (!dto.estado && actual.roles.some((item) => item.rol.nombre === 'ADMINISTRADOR')) {
      const otros = await this.prisma.usuario.count({
        where: {
          estado: true,
          idUsuario: { not: id },
          roles: { some: { rol: { nombre: 'ADMINISTRADOR' } } },
        },
      });
      if (otros === 0) {
        throw new ReglaNegocioError('Debe permanecer al menos un administrador activo.');
      }
    }
    const usuario = await this.prisma.usuario.update({
      where: { idUsuario: id },
      data: { estado: dto.estado },
      select: seleccion,
    });
    if (!dto.estado) {
      await this.autenticacion.revocarSesiones(id);
    }
    await this.auditoria.registrar({
      idUsuario: actorId,
      entidad: 'usuario',
      referenciaId: id,
      accion: dto.estado ? 'ACTIVAR' : 'DESACTIVAR',
    });
    return mapearUsuario(usuario);
  }

  async cambiarContrasena(id: bigint, dto: CambiarContrasenaDto, actorId: bigint) {
    if (!contrasenaCumplePolitica(dto.contrasena)) {
      throw new ReglaNegocioError(mensajePoliticaContrasena());
    }
    await this.exigirUsuario(id);
    await this.prisma.usuario.update({
      where: { idUsuario: id },
      data: { contrasenaHash: await hash(dto.contrasena, 12) },
    });
    await this.autenticacion.revocarSesiones(id);
    await this.auditoria.registrar({
      idUsuario: actorId,
      entidad: 'usuario',
      referenciaId: id,
      accion: 'CAMBIAR_CONTRASENA',
    });
    return { ok: true };
  }

  async listarRoles() {
    const roles = await this.prisma.rol.findMany({
      where: { estado: true },
      orderBy: { nombre: 'asc' },
      select: { idRol: true, nombre: true, descripcion: true },
    });
    return roles.map((rol) => ({
      idRol: rol.idRol.toString(),
      nombre: rol.nombre,
      descripcion: rol.descripcion,
    }));
  }

  private async exigirUsuario(id: bigint) {
    const usuario = await this.prisma.usuario.findUnique({
      where: { idUsuario: id },
      select: seleccion,
    });
    if (!usuario) {
      throw new BadRequestException('El usuario no existe.');
    }
    return usuario;
  }

  private async rolesPorNombre(nombres: string[]) {
    const roles = await this.prisma.rol.findMany({
      where: { nombre: { in: nombres }, estado: true },
    });
    if (roles.length !== new Set(nombres).size) {
      throw new ReglaNegocioError('Uno o más roles no existen.');
    }
    return roles;
  }

  private async conservaAdministrador(id: bigint, rolesNuevos: string[]) {
    if (rolesNuevos.includes('ADMINISTRADOR')) {
      return true;
    }
    const otros = await this.prisma.usuario.count({
      where: {
        estado: true,
        idUsuario: { not: id },
        roles: { some: { rol: { nombre: 'ADMINISTRADOR' } } },
      },
    });
    const eraAdmin = await this.prisma.usuarioRol.findFirst({
      where: { idUsuario: id, rol: { nombre: 'ADMINISTRADOR' } },
    });
    return !eraAdmin || otros > 0;
  }
}

function mapearUsuario(usuario: {
  idUsuario: bigint;
  nombres: string;
  apellidos: string;
  correo: string;
  estado: boolean;
  ultimoAcceso: Date | null;
  creadoEn: Date;
  roles: { rol: { nombre: string } }[];
}) {
  return {
    idUsuario: usuario.idUsuario.toString(),
    nombres: usuario.nombres,
    apellidos: usuario.apellidos,
    correo: usuario.correo,
    estado: usuario.estado,
    ultimoAcceso: usuario.ultimoAcceso?.toISOString() ?? null,
    creadoEn: usuario.creadoEn.toISOString(),
    roles: usuario.roles.map((item) => item.rol.nombre),
  };
}
