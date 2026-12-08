import { FormEvent, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, descargar, tienePermiso } from '../../shared/api/client';
import { useAuth } from '../../shared/auth/AuthProvider';
import { Aviso, Boton, Campo, PageHeader, Tabla, inputClase, mensajeError } from '../../shared/components/ui';
import { usePeriodos } from '../../shared/hooks/usePeriodos';

interface Indicador {
  codigo: string;
  numerador: number;
  denominador: number;
  etiqueta: string;
  motivo: string | null;
  familia?: string;
  fase?: string;
  codigoExpediente?: string | null;
  protocoloRef?: string | null;
}

interface Respuesta {
  nota: string;
  operativo: Indicador[];
  gl: Indicador[];
  si: Indicador[];
  registros: { PRETEST: Indicador[]; POSTEST: Indicador[] };
}

const NOMBRES: Record<string, string> = {
  'GL-1': 'Secciones con horas previamente definidas',
  'GL-2': 'Asignaturas con demanda sustentada',
  'GL-3': 'Docentes dentro de rango aplicable',
  'GL-4': 'Asignaciones compatibles con disponibilidad',
  'GL-5': 'Asignaciones compatibles con perfil',
  'GL-6': 'Secciones con cobertura completa',
  'GL-7': 'Horas lectivas cubiertas',
  'GL-8': 'Propuestas revisadas antes de aprobar',
  'SI-1': 'Conjuntos requeridos incorporados',
  'SI-2': 'Recuperación relacionada correcta (protocolo externo)',
  'SI-3': 'Reglas verificadas (protocolo externo)',
  'SI-4': 'Cálculos automáticos correctos (protocolo externo)',
  'SI-5': 'Reportes sin consolidación externa (protocolo externo)',
  'SI-6': 'Consultas de disponibilidad correctas (protocolo externo)',
};

const SI_EXTERNOS = ['SI-2', 'SI-3', 'SI-4', 'SI-5', 'SI-6'] as const;

export function EvaluacionPage() {
  const { sesion } = useAuth();
  const puedeCapturar = tienePermiso(sesion?.permisos, 'evaluacion:capturar');
  const puedeExportar = tienePermiso(sesion?.permisos, 'reportes:exportar');
  const cliente = useQueryClient();
  const { periodos, periodo, setIdPeriodo } = usePeriodos('periodos-evaluacion');
  const [aviso, setAviso] = useState<string | null>(null);
  const [codigoExpediente, setCodigoExpediente] = useState('');
  const formRef = useRef<HTMLFormElement>(null);
  const indicadores = useQuery({
    queryKey: ['evaluacion', periodo],
    queryFn: () => api<Respuesta>(`/api/v1/evaluacion/indicadores?idPeriodo=${periodo}`),
    enabled: Boolean(periodo),
  });
  const capturar = useMutation({
    mutationFn: (cuerpo: Record<string, unknown>) =>
      api<Respuesta>('/api/v1/evaluacion/capturas', { method: 'POST', body: JSON.stringify(cuerpo) }),
    onSuccess: async () => {
      setAviso(null);
      await cliente.invalidateQueries({ queryKey: ['evaluacion', periodo] });
    },
    onError: (error) => setAviso(mensajeError(error)),
  });

  function tabla(filas: Indicador[]) {
    return (
      <Tabla columnas={['Indicador', 'Numerador', 'Denominador', 'Valor', 'Expediente / protocolo']}>
        {filas.map((fila) => (
          <tr
            key={`${fila.fase ?? 'op'}-${fila.familia ?? ''}-${fila.codigo}-${fila.etiqueta}-${fila.codigoExpediente ?? ''}`}
            className="border-b border-outline-variant/60"
          >
            <td className="px-3 py-2">
              {NOMBRES[fila.codigo] ?? fila.codigo}
              {fila.motivo ? ` — ${fila.motivo}` : ''}
            </td>
            <td className="px-3 py-2">{fila.numerador}</td>
            <td className="px-3 py-2">{fila.denominador}</td>
            <td className="px-3 py-2 font-semibold">{fila.etiqueta}</td>
            <td className="px-3 py-2 text-[12px]">
              {[fila.codigoExpediente, fila.protocoloRef].filter(Boolean).join(' · ') || '—'}
            </td>
          </tr>
        ))}
      </Tabla>
    );
  }

  function capturarFase(fase: 'PRETEST' | 'POSTEST') {
    if (!codigoExpediente.trim()) {
      setAviso('Indique el código de expediente (RN-12) para poder comparar pretest y postest.');
      return;
    }
    const form = formRef.current;
    if (!form) return;
    const datos = new FormData(form);
    const indicadoresSi = SI_EXTERNOS.flatMap((codigo) => {
      const numerador = String(datos.get(`${codigo}-num`) ?? '').trim();
      const denominador = String(datos.get(`${codigo}-den`) ?? '').trim();
      const protocolo = String(datos.get(`${codigo}-prot`) ?? '').trim();
      if (!numerador && !denominador) {
        return [];
      }
      return [
        {
          codigo,
          numerador: Number(numerador || 0),
          denominador: Number(denominador || 0),
          protocoloRef: protocolo || 'Ficha externa sin referencia detallada',
        },
      ];
    });
    capturar.mutate({
      fase,
      idPeriodo: periodo,
      codigoExpediente: codigoExpediente.trim(),
      ...(indicadoresSi.length ? { indicadoresSi } : {}),
    });
  }

  const datos = indicadores.data;

  return (
    <div>
      <PageHeader
        modulo="Evaluación"
        titulo="Indicadores observables GL y SI"
        descripcion="GL-1..GL-8 y SI-1 se calculan del sistema. SI-2..SI-6 solo se registran desde protocolo externo. Pretest y postest no se mezclan."
        accion={null}
      />
      <div className="space-y-4 p-6">
        <Campo etiqueta="Periodo">
          <select className={inputClase} value={periodo} onChange={(evento) => setIdPeriodo(evento.target.value)}>
            {periodos.map((fila) => (
              <option key={fila.idPeriodo} value={fila.idPeriodo}>
                {fila.codigo}
                {fila.estado === 'ACTIVO' ? ' (vigente)' : ''}
              </option>
            ))}
          </select>
        </Campo>
        <Aviso texto={aviso ?? datos?.nota ?? null} />
        <h2 className="text-[14px] font-bold">GL-1 … GL-8 (lectura operativa)</h2>
        {datos ? tabla(datos.gl ?? []) : null}
        <h2 className="text-[14px] font-bold">SI-1 … SI-6</h2>
        {datos ? tabla(datos.si ?? []) : null}
        {puedeCapturar ? (
          <form
            ref={formRef}
            className="space-y-3 rounded border border-outline-variant bg-white p-4"
            onSubmit={(evento: FormEvent) => evento.preventDefault()}
          >
            <Campo etiqueta="Código de expediente (RN-12, mismo en pretest y postest)">
              <input
                className={inputClase}
                value={codigoExpediente}
                onChange={(evento) => setCodigoExpediente(evento.target.value)}
                required
                minLength={3}
                maxLength={60}
                placeholder="Ej. EXP-2026-I-001"
              />
            </Campo>
            <p className="text-[12px] text-on-surface-variant">
              Opcional: registre SI-2..SI-6 solo si tiene ficha/protocolo externo. Vacío = no se inventa porcentaje.
            </p>
            <div className="grid gap-3 md:grid-cols-2">
              {SI_EXTERNOS.map((codigo) => (
                <div key={codigo} className="space-y-2 rounded border border-outline-variant/70 p-3">
                  <p className="text-[12px] font-semibold">
                    {codigo} — {NOMBRES[codigo]}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <Campo etiqueta="Numerador">
                      <input className={inputClase} name={`${codigo}-num`} type="number" min={0} step="1" />
                    </Campo>
                    <Campo etiqueta="Denominador">
                      <input className={inputClase} name={`${codigo}-den`} type="number" min={0} step="1" />
                    </Campo>
                  </div>
                  <Campo etiqueta="Referencia de protocolo">
                    <input className={inputClase} name={`${codigo}-prot`} maxLength={200} placeholder="Ficha / protocolo" />
                  </Campo>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              <Boton tipo="button" variante="secundario" disabled={capturar.isPending} onClick={() => capturarFase('PRETEST')}>
                Capturar pretest
              </Boton>
              <Boton tipo="button" variante="secundario" disabled={capturar.isPending} onClick={() => capturarFase('POSTEST')}>
                Capturar postest
              </Boton>
            </div>
          </form>
        ) : null}
        <h2 className="text-[14px] font-bold">Pretest capturado</h2>
        {datos ? tabla(datos.registros.PRETEST) : null}
        <h2 className="text-[14px] font-bold">Postest capturado</h2>
        {datos ? tabla(datos.registros.POSTEST) : null}
        {puedeExportar && periodo ? (
          <div className="flex gap-2">
            <Boton
              tipo="button"
              variante="secundario"
              onClick={() => {
                void descargar(`/api/v1/evaluacion/evidencia?fase=PRETEST&idPeriodo=${periodo}`, 'evidencia-pretest.csv').catch(
                  (error) => setAviso(mensajeError(error)),
                );
              }}
            >
              Exportar pretest
            </Boton>
            <Boton
              tipo="button"
              variante="secundario"
              onClick={() => {
                void descargar(`/api/v1/evaluacion/evidencia?fase=POSTEST&idPeriodo=${periodo}`, 'evidencia-postest.csv').catch(
                  (error) => setAviso(mensajeError(error)),
                );
              }}
            >
              Exportar postest
            </Boton>
          </div>
        ) : null}
      </div>
    </div>
  );
}
