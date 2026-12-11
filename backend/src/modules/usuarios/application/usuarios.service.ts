import { BadRequestException, Injectable } from '@nestjs/common';
import { compare, hash } from 'bcryptjs';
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
import { IdentidadAutenticada } from '../../seguridad/domain/identidad';
import {
  CambiarContrasenaDto,
  CambiarContrasenaPropiaDto,
  CambiarEstadoDto,
  CrearUsuarioDto,
  EditarUsuarioDto,
} from '../dto/usuario.dto';

const seleccion = {
  idUsuario: true,
  nombres: true,
  apellidos: true,
  correo: true,
  estado: true,
  ultimoAcceso: true,
  creadoEn: true,
  roles: { include: { rol: true } },
  docente: { select: { idDocente: true, codigoDocente: true } },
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
    const correo = normalizarCorreo(dto.correo);
    const existente = await this.prisma.usuario.findUnique({ where: { correo } });
    if (existente) {
      throw new ReglaNegocioError('Ya existe una cuenta con ese correo.');
    }
    const roles = await this.rolesPorNombre(dto.roles);
    const idDocente = await this.docenteParaVincular(dto.roles, correo, dto.idDocente, null);
    const contrasenaHash = await hash(dto.contrasena, 12);
    const usuario = await this.prisma.$transaction(async (tx) => {
      const creado = await tx.usuario.create({
        data: {
          nombres: dto.nombres.trim(),
          apellidos: dto.apellidos.trim(),
          correo,
          contrasenaHash,
          roles: {
            create: roles.map((rol) => ({ idRol: rol.idRol })),
          },
        },
        select: { idUsuario: true },
      });
      if (idDocente) {
        await tx.docente.update({
          where: { idDocente },
          data: { idUsuario: creado.idUsuario },
        });
      }
      return tx.usuario.findUniqueOrThrow({
        where: { idUsuario: creado.idUsuario },
        select: seleccion,
      });
    });
    await this.auditoria.registrar({
      idUsuario: actorId,
      entidad: 'usuario',
      referenciaId: usuario.idUsuario,
      accion: 'CREAR',
      detalle: {
        correo: usuario.correo,
        roles: dto.roles,
        idDocente: idDocente?.toString() ?? null,
      },
    });
    return mapearUsuario(usuario);
  }

  async docentesSinCuenta() {
    const filas = await this.prisma.docente.findMany({
      where: { idUsuario: null, estado: true },
      orderBy: { apellidos: 'asc' },
      select: {
        idDocente: true,
        codigoDocente: true,
        nombres: true,
        apellidos: true,
        correoInstitucional: true,
      },
    });
    return filas.map((fila) => ({
      idDocente: fila.idDocente.toString(),
      codigoDocente: fila.codigoDocente,
      nombres: fila.nombres,
      apellidos: fila.apellidos,
      correoInstitucional: fila.correoInstitucional,
    }));
  }

  async cambiarContrasenaPropia(identidad: IdentidadAutenticada, dto: CambiarContrasenaPropiaDto) {
    const usuario = await this.prisma.usuario.findUnique({
      where: { idUsuario: identidad.idUsuario },
      select: { contrasenaHash: true },
    });
    if (!usuario || !(await compare(dto.actual, usuario.contrasenaHash))) {
      throw new ReglaNegocioError('La contraseña actual no es correcta.');
    }
    if (!contrasenaCumplePolitica(dto.nueva)) {
      throw new ReglaNegocioError(mensajePoliticaContrasena());
    }
    if (dto.actual === dto.nueva) {
      throw new ReglaNegocioError('La nueva contraseña debe ser distinta de la actual.');
    }
    await this.prisma.$transaction([
      this.prisma.usuario.update({
        where: { idUsuario: identidad.idUsuario },
        data: { contrasenaHash: await hash(dto.nueva, 12) },
      }),
      this.prisma.sesion.updateMany({
        where: {
          idUsuario: identidad.idUsuario,
          revocadaEn: null,
          idSesion: { not: identidad.idSesion },
        },
        data: { revocadaEn: new Date() },
      }),
    ]);
    await this.auditoria.registrar({
      idUsuario: identidad.idUsuario,
      entidad: 'usuario',
      referenciaId: identidad.idUsuario,
      accion: 'CAMBIAR_CONTRASENA_PROPIA',
    });
    return { ok: true };
  }

  async editar(id: bigint, dto: EditarUsuarioDto, actorId: bigint) {
    const roles = dto.roles ? await this.rolesPorNombre(dto.roles) : null;
    if (roles && !(await this.conservaAdministrador(id, dto.roles ?? []))) {
      throw new ReglaNegocioError('Debe permanecer al menos un administrador activo.');
    }
    const actual = await this.exigirUsuario(id);
    const rolesFinales = dto.roles ?? actual.roles.map((item) => item.rol.nombre);
    const correoFinal = dto.correo ? normalizarCorreo(dto.correo) : actual.correo;
    const idDocente = actual.docente
      ? null
      : await this.docenteParaVincular(rolesFinales, correoFinal, dto.idDocente, id);
    const usuario = await this.prisma.$transaction(async (tx) => {
      if (roles) {
        await tx.usuarioRol.deleteMany({ where: { idUsuario: id } });
        await tx.usuarioRol.createMany({
          data: roles.map((rol) => ({ idUsuario: id, idRol: rol.idRol })),
        });
      }
      if (idDocente) {
        await tx.docente.update({ where: { idDocente }, data: { idUsuario: id } });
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

  private async docenteParaVincular(
    roles: string[],
    correo: string,
    idDocenteSolicitado: string | undefined,
    idUsuario: bigint | null,
  ): Promise<bigint | null> {
    if (!roles.includes('DOCENTE')) {
      if (idDocenteSolicitado) {
        throw new ReglaNegocioError('Solo una cuenta con rol DOCENTE puede vincularse a una ficha docente.');
      }
      return null;
    }
    const docente = idDocenteSolicitado
      ? await this.prisma.docente.findUnique({ where: { idDocente: BigInt(idDocenteSolicitado) } })
      : await this.prisma.docente.findFirst({
          where: { correoInstitucional: correo, idUsuario: null },
        });
    if (!docente) {
      throw new ReglaNegocioError(
        'Una cuenta DOCENTE debe vincularse a una ficha del padrón docente. Seleccione el docente o registre primero su ficha con el mismo correo institucional.',
      );
    }
    if (docente.idUsuario && docente.idUsuario !== idUsuario) {
      throw new ReglaNegocioError('Ese docente ya tiene una cuenta de acceso.');
    }
    return docente.idDocente;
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
  docente: { idDocente: bigint; codigoDocente: string } | null;
}) {
  return {
    docente: usuario.docente
      ? { idDocente: usuario.docente.idDocente.toString(), codigoDocente: usuario.docente.codigoDocente }
      : null,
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
