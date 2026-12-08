import { BadRequestException, Injectable, StreamableFile } from '@nestjs/common';
import { PrismaService } from '../../../shared/prisma/prisma.service';
import { AuditoriaService } from '../../auditoria/application/auditoria.service';
import { IdentidadAutenticada } from '../../seguridad/domain/identidad';
import { Instantanea, leerInstantanea } from './instantanea';
import { csvCarga, csvCobertura, lineasReporte, pdfTexto } from './documento-reporte';

function id(valor: string): bigint {
  if (!/^\d+$/.test(valor)) {
    throw new BadRequestException('Indique la versión congelada. El reporte no mezcla borradores ni periodos.');
  }
  return BigInt(valor);
}

@Injectable()
export class ReporteService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditoria: AuditoriaService,
  ) {}

  async cobertura(idVersion: string) {
    const { version, instantanea } = await this.cargar(idVersion);
    return {
      idVersion: version.idVersion.toString(),
      numero: version.numero,
      estado: version.estado,
      codigo: version.propuesta.codigo,
      origen: 'version_congelada',
      resumen: instantanea.resumen,
      cobertura: instantanea.cobertura,
    };
  }

  async cargaDocente(idVersion: string) {
    const { version, instantanea } = await this.cargar(idVersion);
    const porDocente = new Map<string, { docente: string; codigoDocente: string; dedicacion: string; horas: number; asignaturas: string[]; alertas: string[] }>();
    for (const linea of instantanea.asignaciones) {
      const actual = porDocente.get(linea.idDocente) ?? {
        docente: linea.docente,
        codigoDocente: linea.codigoDocente,
        dedicacion: linea.dedicacion,
        horas: 0,
        asignaturas: [],
        alertas: [],
      };
      actual.horas += linea.horasAsignadas;
      actual.asignaturas.push(`${linea.codigoAsignatura} ${linea.seccion} ${linea.tipo}`);
      actual.alertas.push(...linea.alertas.map((alerta) => alerta.nivel));
      porDocente.set(linea.idDocente, actual);
    }
    return {
      idVersion: version.idVersion.toString(),
      codigo: version.propuesta.codigo,
      estado: version.estado,
      origen: 'version_congelada',
      docentes: [...porDocente.values()],
      sinCobertura: instantanea.cobertura
        .filter((fila) => fila.horasCubiertas === 0)
        .map((fila) => ({
          codigoAsignatura: fila.codigoAsignatura,
          asignatura: fila.asignatura,
          seccion: fila.seccion,
          tipo: fila.tipo,
          horasRequeridas: fila.horasRequeridas,
        })),
    };
  }

  async exportar(idVersion: string, formato: 'csv' | 'pdf', actor: IdentidadAutenticada) {
    const { version, instantanea } = await this.cargar(idVersion);
    await this.auditoria.registrar({
      idUsuario: actor.idUsuario,
      entidad: 'reporte',
      referenciaId: version.idVersion,
      accion: 'EXPORTAR',
      detalle: { formato, codigo: version.propuesta.codigo },
    });
    if (formato === 'pdf') {
      const archivo = pdfTexto(lineasReporte(version.propuesta.codigo, instantanea));
      return new StreamableFile(archivo, {
        type: 'application/pdf',
        disposition: `attachment; filename="${version.propuesta.codigo}-v${version.numero}.pdf"`,
      });
    }
    const csv = `${csvCobertura(instantanea)}\r\n${csvCarga(instantanea)}`;
    return new StreamableFile(Buffer.from(csv, 'utf8'), {
      type: 'text/csv; charset=utf-8',
      disposition: `attachment; filename="${version.propuesta.codigo}-v${version.numero}.csv"`,
    });
  }

  private async cargar(idVersion: string): Promise<{ version: { idVersion: bigint; numero: number; estado: string; propuesta: { codigo: string } }; instantanea: Instantanea }> {
    const version = await this.prisma.versionPropuesta.findUnique({
      where: { idVersion: id(idVersion) },
      include: { propuesta: true },
    });
    if (!version) {
      throw new BadRequestException('La versión no existe. El reporte no usa datos de otra versión.');
    }
    return { version, instantanea: leerInstantanea(version.instantanea) };
  }
}
