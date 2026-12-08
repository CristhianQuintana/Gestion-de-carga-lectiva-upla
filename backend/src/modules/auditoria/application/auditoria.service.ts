import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../../shared/prisma/prisma.service';

const CLAVES_SENSIBLES = /contrasena|password|token|cookie|secreto|authorization/i;

function sanitizar(valor: unknown): unknown {
  if (Array.isArray(valor)) {
    return valor.map((item) => sanitizar(item));
  }
  if (valor && typeof valor === 'object') {
    const resultado: Record<string, unknown> = {};
    for (const [clave, contenido] of Object.entries(valor as Record<string, unknown>)) {
      resultado[clave] = CLAVES_SENSIBLES.test(clave) ? '[omitido]' : sanitizar(contenido);
    }
    return resultado;
  }
  return valor;
}

@Injectable()
export class AuditoriaService {
  constructor(private readonly prisma: PrismaService) {}

  async registrar(input: {
    idUsuario: bigint | null;
    entidad: string;
    referenciaId: bigint;
    accion: string;
    detalle?: Record<string, unknown>;
  }): Promise<void> {
    await this.prisma.auditoria.create({
      data: {
        idUsuario: input.idUsuario,
        entidad: input.entidad,
        referenciaId: input.referenciaId,
        accion: input.accion,
        detalle: input.detalle
          ? (sanitizar(input.detalle) as Prisma.InputJsonValue)
          : undefined,
      },
    });
  }
}
