import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Permisos } from '../../../shared/decorators/seguridad.decorators';
import { UsuarioActual } from '../../../shared/decorators/usuario-actual.decorator';
import { PrismaService } from '../../../shared/prisma/prisma.service';
import { IdentidadAutenticada } from '../../seguridad/domain/identidad';
import { PERMISOS } from '../../seguridad/domain/permisos';

@ApiTags('panel')
@Controller('panel')
export class PanelController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('resumen')
  @Permisos(PERMISOS.PANEL_VER)
  @ApiOperation({ summary: 'Resumen operativo según el alcance del rol' })
  async resumen(@UsuarioActual() identidad: IdentidadAutenticada) {
    const veInstitucional = identidad.permisos.includes(PERMISOS.DOCENTES_LEER);
    const periodoActivo = await this.prisma.periodoAcademico.findFirst({
      where: { estado: 'ACTIVO' },
      orderBy: { fechaInicio: 'desc' },
    });
    const docenteVinculado = await this.prisma.docente.findUnique({
      where: { idUsuario: identidad.idUsuario },
      select: { idDocente: true, codigoDocente: true, nombres: true, apellidos: true },
    });

    if (!veInstitucional) {
      const propias = docenteVinculado && periodoActivo
        ? await this.prisma.asignacionCarga.findMany({
            where: {
              idDocente: docenteVinculado.idDocente,
              idPeriodo: periodoActivo.idPeriodo,
              estado: 'ACTIVA',
            },
            include: { bloques: true, componente: true, seccion: { include: { asignatura: true } } },
          })
        : [];
      const horas = propias.reduce((total, fila) => total + Number(fila.horasAsignadas), 0);
      const bloques = propias.reduce((total, fila) => total + fila.bloques.length, 0);
      return {
        modo: 'docente' as const,
        periodoActivo: periodoActivo?.codigo ?? null,
        conteos: null,
        propia: {
          asignaciones: propias.length,
          horasAsignadas: horas,
          bloques,
        },
        docenteVinculado: docenteVinculado
          ? {
              codigoDocente: docenteVinculado.codigoDocente,
              nombre: `${docenteVinculado.nombres} ${docenteVinculado.apellidos}`,
            }
          : null,
        alcance:
          'Solo ve su horario, su disponibilidad y sus asignaciones. No consulta catálogos ni la carga de otros docentes.',
      };
    }

    const [periodos, docentes, asignaturas, secciones, demandasDocumentadas, demandasNoSustentadas, reglasPendientes, docentesSinDisponibilidad] =
      await Promise.all([
        this.prisma.periodoAcademico.count(),
        this.prisma.docente.count({ where: { estado: true } }),
        this.prisma.asignatura.count({ where: { estado: true } }),
        this.prisma.seccion.count({ where: { estado: { not: 'INACTIVA' } } }),
        this.prisma.demandaAcademica.count({ where: { estado: 'DOCUMENTADA' } }),
        this.prisma.demandaAcademica.count({ where: { estado: 'NO_SUSTENTADA' } }),
        this.prisma.reglaCargaLectiva.count({ where: { estado: 'PENDIENTE' } }),
        periodoActivo
          ? this.prisma.docente.count({
              where: {
                estado: true,
                disponibilidades: { none: { idPeriodo: periodoActivo.idPeriodo, estado: true } },
              },
            })
          : Promise.resolve(0),
      ]);
    return {
      modo: 'institucional' as const,
      periodoActivo: periodoActivo?.codigo ?? null,
      conteos: {
        periodos,
        docentes,
        asignaturas,
        secciones,
        demandasDocumentadas,
        demandasNoSustentadas,
        docentesSinDisponibilidad,
        reglasPendientes,
      },
      propia: null,
      docenteVinculado: docenteVinculado
        ? {
            codigoDocente: docenteVinculado.codigoDocente,
            nombre: `${docenteVinculado.nombres} ${docenteVinculado.apellidos}`,
          }
        : null,
      alcance:
        'La propuesta se versiona y se congela al enviarla. Solo una versión revisada conforme puede aprobarse o rechazarse. Una regla pendiente no fija tope.',
    };
  }
}
