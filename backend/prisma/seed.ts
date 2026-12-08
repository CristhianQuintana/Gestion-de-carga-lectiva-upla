import { PrismaClient } from '@prisma/client';
import { hash } from 'bcryptjs';
import {
  DESCRIPCION_ROL,
  PERMISOS,
  PERMISOS_POR_ROL,
  ROLES,
} from '../src/modules/seguridad/domain/permisos';
import { CORREOS, poblarFacultad } from './poblar-facultad';

const prisma = new PrismaClient();

async function main() {
  const clave = process.env.SEED_PASSWORD ?? 'Cambiar.Esta.Clave.2026';
  const contrasenaHash = await hash(clave, 12);

  for (const nombre of Object.values(PERMISOS)) {
    const modulo = nombre.split(':')[0];
    await prisma.permiso.upsert({
      where: { nombre },
      update: { modulo, descripcion: nombre },
      create: { nombre, modulo, descripcion: nombre },
    });
  }

  for (const nombre of ROLES) {
    const rol = await prisma.rol.upsert({
      where: { nombre },
      update: { descripcion: DESCRIPCION_ROL[nombre], estado: true },
      create: { nombre, descripcion: DESCRIPCION_ROL[nombre] },
    });
    const permisos = await prisma.permiso.findMany({
      where: { nombre: { in: PERMISOS_POR_ROL[nombre] } },
    });
    await prisma.rolPermiso.deleteMany({ where: { idRol: rol.idRol } });
    await prisma.rolPermiso.createMany({
      data: permisos.map((permiso) => ({ idRol: rol.idRol, idPermiso: permiso.idPermiso })),
    });
  }

  const cuentas = [
    ['ADMINISTRADOR', 'ada.quispe@fmh.upla.edu.pe', 'Ada', 'Quispe', 'admin@fmh.upla.edu.pe'],
    ['OPERADOR', 'luis.huaman@fmh.upla.edu.pe', 'Luis', 'Huamán', 'operador@fmh.upla.edu.pe'],
    ['REVISOR', 'maria.cardenas@fmh.upla.edu.pe', 'María', 'Cárdenas', 'revisor@fmh.upla.edu.pe'],
    ['APROBADOR', 'jorge.palomino@fmh.upla.edu.pe', 'Jorge', 'Palomino', 'aprobador@fmh.upla.edu.pe'],
    ['DOCENTE', 'elena.rojas@fmh.upla.edu.pe', 'Elena', 'Rojas', 'docente@fmh.upla.edu.pe'],
    ['AUDITOR', 'pedro.salinas@fmh.upla.edu.pe', 'Pedro', 'Salinas', 'auditor@fmh.upla.edu.pe'],
  ] as const;

  const usuarios = new Map<string, bigint>();
  for (const [rolNombre, correo, nombres, apellidos, anterior] of cuentas) {
    const previo = await prisma.usuario.findUnique({ where: { correo: anterior } });
    const actual = await prisma.usuario.findUnique({ where: { correo } });
    if (previo && !actual) {
      await prisma.usuario.update({ where: { idUsuario: previo.idUsuario }, data: { correo } });
    }
    const rol = await prisma.rol.findUniqueOrThrow({ where: { nombre: rolNombre } });
    const usuario = await prisma.usuario.upsert({
      where: { correo },
      update: { nombres, apellidos, contrasenaHash, estado: true },
      create: { correo, nombres, apellidos, contrasenaHash },
    });
    await prisma.usuarioRol.deleteMany({ where: { idUsuario: usuario.idUsuario } });
    await prisma.usuarioRol.create({
      data: { idUsuario: usuario.idUsuario, idRol: rol.idRol },
    });
    usuarios.set(rolNombre, usuario.idUsuario);
  }

  if (CORREOS.length !== cuentas.length) {
    throw new Error('Las cuentas institucionales no coinciden.');
  }
  await poblarFacultad(prisma, {
    operador: usuarios.get('OPERADOR')!,
    revisor: usuarios.get('REVISOR')!,
    docente: usuarios.get('DOCENTE')!,
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error: unknown) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
