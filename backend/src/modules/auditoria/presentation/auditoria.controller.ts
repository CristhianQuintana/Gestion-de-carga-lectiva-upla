import { BadRequestException, Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { validateSync } from 'class-validator';
import { Permisos } from '../../../shared/decorators/seguridad.decorators';
import { PrismaService } from '../../../shared/prisma/prisma.service';
import { PERMISOS } from '../../seguridad/domain/permisos';
import { PaginacionDto, metaPaginacion, saltar } from '../../../shared/http/paginacion';
import { plainToInstance } from 'class-transformer';

@ApiTags('auditoria')
@Controller('auditoria')
export class AuditoriaController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @Permisos(PERMISOS.AUDITORIA_LEER)
  @ApiOperation({ summary: 'Consultar eventos de auditoría' })
  async listar(@Query() query: Record<string, unknown>) {
    const paginacion = plainToInstance(PaginacionDto, query, { enableImplicitConversion: true });
    const errores = validateSync(paginacion);
    if (errores.length) {
      throw new BadRequestException('Los parámetros de paginación no son válidos.');
    }
    const where = paginacion.q
      ? {
          OR: [
            { entidad: { contains: paginacion.q, mode: 'insensitive' as const } },
            { accion: { contains: paginacion.q, mode: 'insensitive' as const } },
          ],
        }
      : {};
    const [total, filas] = await this.prisma.$transaction([
      this.prisma.auditoria.count({ where }),
      this.prisma.auditoria.findMany({
        where,
        orderBy: { fecha: 'desc' },
        skip: saltar(paginacion.page, paginacion.pageSize),
        take: paginacion.pageSize,
        include: { usuario: { select: { correo: true, nombres: true, apellidos: true } } },
      }),
    ]);
    return {
      data: filas.map((fila) => ({
        idEvento: fila.idEvento.toString(),
        entidad: fila.entidad,
        referenciaId: fila.referenciaId.toString(),
        accion: fila.accion,
        detalle: fila.detalle,
        fecha: fila.fecha.toISOString(),
        usuario: fila.usuario
          ? `${fila.usuario.nombres} ${fila.usuario.apellidos} <${fila.usuario.correo}>`
          : null,
      })),
      meta: metaPaginacion(total, paginacion.page, paginacion.pageSize),
    };
  }
}
