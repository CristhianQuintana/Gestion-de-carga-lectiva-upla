import { BadRequestException, Injectable, StreamableFile } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../../shared/prisma/prisma.service';
import { AuditoriaService } from '../../auditoria/application/auditoria.service';
import { horasCubiertas } from '../../asignacion/domain/reglas-asignacion';
import { IdentidadAutenticada } from '../../seguridad/domain/identidad';
import { CapturarEvaluacionDto } from '../dto/propuesta.dto';
import { Indicador, indicador } from '../domain/reglas-propuesta';

function id(valor: string, etiqueta: string): bigint {
  if (!/^\d+$/.test(valor)) {
    throw new BadRequestException(`El identificador de ${etiqueta} no es válido.`);
  }
  return BigInt(valor);
}

function numero(valor: Prisma.Decimal | number | null | undefined): number {
  return valor == null ? 0 : Number(valor);
}

type IndicadorExtendido = Indicador & { familia: 'GL' | 'SI'; protocoloRef?: string | null };

@Injectable()
export class EvaluacionService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditoria: AuditoriaService,
  ) {}

  async indicadores(idPeriodo: string) {
    const periodo = id(idPeriodo, 'periodo');
    const operativos = await this.calcularTodos(periodo);
    const registros = await this.prisma.registroEvaluacion.findMany({
      where: { idPeriodo: periodo },
      orderBy: [{ codigoExpediente: 'asc' }, { capturadoEn: 'asc' }],
    });
    return {
      nota: 'Pretest y postest se conservan por separado. SI-2..SI-6 requieren ficha/protocolo externo; no se inventan. RN-12: use el mismo codigoExpediente en ambas fases.',
      operativo: operativos,
      gl: operativos.filter((item) => item.familia === 'GL'),
      si: operativos.filter((item) => item.familia === 'SI'),
      registros: {
        PRETEST: registros.filter((fila) => fila.fase === 'PRETEST').map((fila) => this.presentar(fila)),
        POSTEST: registros.filter((fila) => fila.fase === 'POSTEST').map((fila) => this.presentar(fila)),
      },
    };
  }

  async capturar(dto: CapturarEvaluacionDto, actor: IdentidadAutenticada) {
    const periodo = id(dto.idPeriodo, 'periodo');
    const existe = await this.prisma.periodoAcademico.findUnique({ where: { idPeriodo: periodo } });
    if (!existe) {
      throw new BadRequestException('El periodo no existe.');
    }
    const codigoExpediente = dto.codigoExpediente.trim();
    const operativos = await this.calcularTodos(periodo);
    const externos = (dto.indicadoresSi ?? []).map((item) => {
      const base = indicador(item.codigo, item.numerador, item.denominador, 'Sin ensayos en el protocolo declarado.');
      return {
        ...base,
        familia: 'SI' as const,
        protocoloRef: item.protocoloRef.trim(),
      };
    });
    const aGuardar = [
      ...operativos.filter((item) => item.familia === 'GL' || item.codigo === 'SI-1'),
      ...externos,
    ];
    await this.prisma.registroEvaluacion.createMany({
      data: aGuardar.map((item) => ({
        fase: dto.fase,
        familia: item.familia,
        codigoIndicador: item.codigo,
        numerador: item.numerador,
        denominador: item.denominador,
        valor: item.valor,
        motivoNa: item.motivo,
        codigoExpediente,
        protocoloRef: item.protocoloRef ?? null,
        idPeriodo: periodo,
        capturadoPor: actor.idUsuario,
      })),
    });
    await this.auditoria.registrar({
      idUsuario: actor.idUsuario,
      entidad: 'evaluacion',
      referenciaId: periodo,
      accion: 'CAPTURAR',
      detalle: { fase: dto.fase, codigoExpediente, indicadores: aGuardar.length },
    });
    return this.indicadores(dto.idPeriodo);
  }

  async evidencia(fase: string, idPeriodo: string) {
    if (fase !== 'PRETEST' && fase !== 'POSTEST') {
      throw new BadRequestException('Indique la fase PRETEST o POSTEST. No se exportan mezcladas.');
    }
    const periodo = id(idPeriodo, 'periodo');
    const filas = await this.prisma.registroEvaluacion.findMany({
      where: { fase, idPeriodo: periodo },
      orderBy: [{ codigoExpediente: 'asc' }, { familia: 'asc' }, { codigoIndicador: 'asc' }],
    });
    const encabezado = [
      'fase',
      'familia',
      'codigo_expediente',
      'indicador',
      'numerador',
      'denominador',
      'valor',
      'motivo',
      'protocolo_ref',
    ];
    const cuerpo = filas.map((fila) => [
      fila.fase,
      fila.familia,
      fila.codigoExpediente ?? '',
      fila.codigoIndicador,
      String(numero(fila.numerador)),
      String(numero(fila.denominador)),
      fila.valor == null ? 'N/A' : String(numero(fila.valor)),
      fila.motivoNa ?? '',
      fila.protocoloRef ?? '',
    ]);
    const csv = [encabezado, ...cuerpo]
      .map((fila) => fila.map((valor) => `"${valor.replace(/"/g, '""')}"`).join(','))
      .join('\r\n');
    return new StreamableFile(Buffer.from(`\uFEFF${csv}`, 'utf8'), {
      type: 'text/csv; charset=utf-8',
      disposition: `attachment; filename="evidencia-${fase}.csv"`,
    });
  }

  private async calcularTodos(idPeriodo: bigint): Promise<IndicadorExtendido[]> {
    const [secciones, demandas, docentes, asignaciones, propuestas, reglas, requisitos] = await Promise.all([
      this.prisma.seccion.findMany({
        where: { idPeriodo, estado: { not: 'INACTIVA' } },
        include: {
          asignatura: true,
          componentes: { where: { estado: true } },
          demandas: { where: { estado: { not: 'INACTIVA' } } },
        },
      }),
      this.prisma.demandaAcademica.count({
        where: { estado: { not: 'INACTIVA' }, seccion: { idPeriodo }, idFuente: { not: null } },
      }),
      this.prisma.docente.findMany({
        where: { estado: true },
        include: {
          tipoDedicacion: true,
          disponibilidades: { where: { idPeriodo, estado: true, idFuente: { not: null } } },
          perfiles: { include: { requisito: true } },
          asignaciones: {
            where: { idPeriodo, estado: 'ACTIVA' },
            include: { validaciones: true, bloques: true, componente: { include: { seccion: { include: { asignatura: true } } } } },
          },
        },
      }),
      this.prisma.asignacionCarga.findMany({
        where: { idPeriodo, estado: 'ACTIVA' },
        include: { validaciones: true, componente: true },
      }),
      this.prisma.propuestaCarga.findMany({
        where: { idPeriodo },
        include: { versiones: { include: { revision: true, decision: true } } },
      }),
      this.prisma.reglaCargaLectiva.findMany({
        where: { idPeriodo, estado: 'VIGENTE' },
      }),
      this.prisma.requisitoPerfil.count({ where: { estado: true, esObligatorio: true } }),
    ]);

    const seccionesConHoras = secciones.filter((s) =>
      s.componentes.every((c) => numero(c.horasRequeridas) > 0) && s.componentes.length > 0,
    );
    const asignaturasIds = [...new Set(secciones.map((s) => s.idAsignatura.toString()))];
    const asignaturasConDemanda = asignaturasIds.filter((idAsig) =>
      secciones.some(
        (s) =>
          s.idAsignatura.toString() === idAsig &&
          s.demandas.some((d) => d.idFuente != null && d.estado !== 'INACTIVA' && d.estado !== 'NO_SUSTENTADA'),
      ),
    );

    let horasRequeridas = 0;
    let horasCubiertasTotal = 0;
    const porSeccion = new Map<string, { requeridas: number; cubiertas: number }>();
    for (const seccion of secciones) {
      let req = 0;
      let cub = 0;
      for (const componente of seccion.componentes) {
        const requeridas = numero(componente.horasRequeridas);
        const asignadas = asignaciones
          .filter((a) => a.idComponente === componente.idComponente)
          .map((a) => numero(a.horasAsignadas));
        const cubiertas = horasCubiertas(requeridas, asignadas);
        req += requeridas;
        cub += cubiertas;
        horasRequeridas += requeridas;
        horasCubiertasTotal += cubiertas;
      }
      porSeccion.set(seccion.idSeccion.toString(), { requeridas: req, cubiertas: cub });
    }
    const listaSecciones = [...porSeccion.values()];
    const seccionesCubiertas = listaSecciones.filter((f) => f.requeridas > 0 && f.cubiertas >= f.requeridas).length;

    const docentesEvaluablesRango = docentes.filter((d) =>
      reglas.some((r) => r.idTipoDedicacion === d.idTipoDedicacion && r.horasMinimas != null && r.horasMaximas != null),
    );
    const docentesConformes = docentesEvaluablesRango.filter((d) => {
      const regla = reglas.find((r) => r.idTipoDedicacion === d.idTipoDedicacion);
      if (!regla || regla.horasMinimas == null || regla.horasMaximas == null) return false;
      const horas = d.asignaciones.reduce((t, a) => t + numero(a.horasAsignadas), 0);
      return horas >= numero(regla.horasMinimas) && horas <= numero(regla.horasMaximas);
    });

    const asignacionesConDisponibilidadOk = asignaciones.filter(
      (a) => !a.validaciones.some((v) => v.codigo === 'DISPONIBILIDAD' && v.nivel === 'BLOQUEO'),
    );
    const asignacionesSujetasPerfil = requisitos > 0 ? asignaciones : [];
    const asignacionesPerfilOk = asignacionesSujetasPerfil.filter(
      (a) => !a.validaciones.some((v) => v.codigo === 'PERFIL' && v.nivel === 'BLOQUEO'),
    );

    const versionesPresentadas = propuestas.flatMap((p) => p.versiones).filter((v) => v.estado !== 'BORRADOR');
    const versionesRevisadas = versionesPresentadas.filter((v) => v.revision != null);

    // SI-1: módulos del MVP con al menos un registro operativo en el periodo / 7
    const modulos = [
      secciones.length > 0,
      demandas > 0 || secciones.some((s) => s.demandas.length > 0),
      docentes.some((d) => d.disponibilidades.length > 0),
      docentes.some((d) => d.perfiles.length > 0) || requisitos > 0,
      reglas.length > 0,
      asignaciones.length > 0,
      propuestas.length > 0,
    ];
    const si1Integrados = modulos.filter(Boolean).length;

    const gl: IndicadorExtendido[] = [
      { ...indicador('GL-1', seccionesConHoras.length, secciones.length, 'No hay secciones previstas en el periodo.'), familia: 'GL' },
      { ...indicador('GL-2', asignaturasConDemanda.length, Math.max(asignaturasIds.length, 0), 'No hay asignaturas previstas.'), familia: 'GL' },
      {
        ...indicador(
          'GL-3',
          docentesConformes.length,
          docentesEvaluablesRango.length,
          'No hay docentes con rango vigente aplicable (sin inventar topes).',
        ),
        familia: 'GL',
      },
      {
        ...indicador(
          'GL-4',
          asignacionesConDisponibilidadOk.length,
          asignaciones.length,
          'No hay asignaciones activas para evaluar disponibilidad.',
        ),
        familia: 'GL',
      },
      {
        ...indicador(
          'GL-5',
          asignacionesPerfilOk.length,
          asignacionesSujetasPerfil.length,
          'No hay requisitos de perfil obligatorios aplicables.',
        ),
        familia: 'GL',
      },
      {
        ...indicador(
          'GL-6',
          seccionesCubiertas,
          listaSecciones.length,
          'No hay secciones con componentes activos en el periodo.',
        ),
        familia: 'GL',
      },
      {
        ...indicador(
          'GL-7',
          horasCubiertasTotal,
          horasRequeridas,
          'No hay horas requeridas en componentes activos del periodo.',
        ),
        familia: 'GL',
      },
      {
        ...indicador(
          'GL-8',
          versionesRevisadas.length,
          versionesPresentadas.length,
          'No hay propuestas presentadas para medir revisión previa.',
        ),
        familia: 'GL',
      },
    ];

    const si: IndicadorExtendido[] = [
      {
        ...indicador(
          'SI-1',
          si1Integrados,
          7,
          'No se pudo medir integración de conjuntos requeridos.',
        ),
        familia: 'SI',
        protocoloRef: 'Cálculo interno: módulos M02–M07 con datos en el periodo / 7',
      },
      {
        ...indicador('SI-2', 0, 0, 'Requiere protocolo externo de pruebas de recuperación. No se inventa desde transacciones.'),
        familia: 'SI',
        protocoloRef: null,
      },
      {
        ...indicador('SI-3', 0, 0, 'Requiere ficha externa de reglas verificadas. No se inventa desde transacciones.'),
        familia: 'SI',
        protocoloRef: null,
      },
      {
        ...indicador('SI-4', 0, 0, 'Requiere protocolo externo de cálculos. No se inventa desde transacciones.'),
        familia: 'SI',
        protocoloRef: null,
      },
      {
        ...indicador('SI-5', 0, 0, 'Requiere evaluación externa de reportes. No se inventa desde transacciones.'),
        familia: 'SI',
        protocoloRef: null,
      },
      {
        ...indicador('SI-6', 0, 0, 'Requiere protocolo externo de consultas de disponibilidad. No se inventa desde transacciones.'),
        familia: 'SI',
        protocoloRef: null,
      },
    ];

    return [...gl, ...si];
  }

  private presentar(fila: {
    fase: string;
    familia: string;
    codigoIndicador: string;
    numerador: Prisma.Decimal;
    denominador: Prisma.Decimal;
    valor: Prisma.Decimal | null;
    motivoNa: string | null;
    codigoExpediente: string | null;
    protocoloRef: string | null;
    capturadoEn: Date;
  }) {
    return {
      fase: fila.fase,
      familia: fila.familia,
      codigo: fila.codigoIndicador,
      numerador: numero(fila.numerador),
      denominador: numero(fila.denominador),
      etiqueta: fila.valor == null ? 'N/A' : String(numero(fila.valor)),
      motivo: fila.motivoNa,
      codigoExpediente: fila.codigoExpediente,
      protocoloRef: fila.protocoloRef,
      capturadoEn: fila.capturadoEn.toISOString(),
    };
  }
}
