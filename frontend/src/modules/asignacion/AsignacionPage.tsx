import { useMemo, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, Pagina, tienePermiso } from '../../shared/api/client';
import { useAuth } from '../../shared/auth/AuthProvider';
import { DocenteAutocomplete } from '../../shared/components/DocenteAutocomplete';
import { Aviso, Boton, Campo, FilaVacia, PageHeader, Paginacion, Tabla, inputClase, mensajeError } from '../../shared/components/ui';
import { usePeriodos } from '../../shared/hooks/usePeriodos';
interface CoberturaFila {
  idComponente: string;
  idSeccion: string;
  codigoAsignatura: string;
  asignatura: string;
  seccion: string;
  tipo: string;
  horasRequeridas: number;
  horasCubiertas: number;
  porcentaje: number | null;
  demandaDocumentada: boolean;
  seccionCompleta: boolean;
  docentes: string[];
}
interface Cobertura {
  data: CoberturaFila[];
  resumen: {
    horasRequeridas: number;
    horasCubiertas: number;
    seccionesCubiertas: number;
    seccionesParciales: number;
    seccionesSinCobertura: number;
  };
}
interface Alerta {
  nivel: 'BLOQUEO' | 'ADVERTENCIA' | 'PENDIENTE';
  codigo: string;
  mensaje: string;
}
interface Evaluacion {
  horasAsignadas: number;
  puedeConfirmar: boolean;
  alertas: Alerta[];
  cobertura?: { horasRequeridas: number; horasCubiertas: number; horasCubiertasSiConfirma: number };
}
interface Asignacion {
  idAsignacion: string;
  docente: string;
  codigoDocente: string;
  codigoAsignatura: string;
  asignatura: string;
  seccion: string;
  tipo: string;
  horasAsignadas: number;
  bloques: { diaSemana: number; horaInicio: string; horaFin: string; aula: string | null }[];
  alertas: Alerta[];
}

const DIAS = ['', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
const COLOR: Record<Alerta['nivel'], string> = {
  BLOQUEO: 'border-rose-200 bg-rose-50 text-rose-900',
  ADVERTENCIA: 'border-amber-200 bg-amber-50 text-amber-950',
  PENDIENTE: 'border-slate-200 bg-slate-50 text-slate-800',
};

const TIPOS_EXCEPCION = [
  { codigo: 'SOLAPAMIENTO', etiqueta: 'Solapamiento horario' },
  { codigo: 'DISPONIBILIDAD', etiqueta: 'Fuera de disponibilidad documentada' },
  { codigo: 'PERFIL', etiqueta: 'Perfil incompleto' },
  { codigo: 'RANGO', etiqueta: 'Fuera de rango de horas' },
  { codigo: 'COBERTURA', etiqueta: 'Cobertura ya cubierta' },
] as const;

export function AsignacionPage() {
  const { sesion } = useAuth();
  const puedeCrear = tienePermiso(sesion?.permisos, 'asignaciones:crear');
  const puedeExceptuar = tienePermiso(sesion?.permisos, 'asignaciones:exceptuar');
  const veCobertura = tienePermiso(sesion?.permisos, 'asignaciones:leer');
  const cliente = useQueryClient();
  const { periodos, periodo, setIdPeriodo } = usePeriodos('periodos-asignacion');
  const [idComponente, setIdComponente] = useState('');
  const [idDocente, setIdDocente] = useState('');
  const [aviso, setAviso] = useState<string | null>(null);
  const [evaluacion, setEvaluacion] = useState<Evaluacion | null>(null);
  const [usarExcepcion, setUsarExcepcion] = useState(false);
  const [tipoExcepcion, setTipoExcepcion] = useState<(typeof TIPOS_EXCEPCION)[number]['codigo']>('SOLAPAMIENTO');
  const [motivoExcepcion, setMotivoExcepcion] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const formulario = useRef<HTMLFormElement>(null);

  const cobertura = useQuery({
    queryKey: ['cobertura-asignacion', periodo],
    queryFn: () => api<Cobertura>(`/api/v1/asignaciones/cobertura?idPeriodo=${periodo}`),
    enabled: veCobertura && Boolean(periodo),
  });
  const asignaciones = useQuery({
    queryKey: ['asignaciones', periodo, page, pageSize],
    queryFn: () =>
      api<Pagina<Asignacion>>(
        `/api/v1/asignaciones?page=${page}&pageSize=${pageSize}&idPeriodo=${periodo}`,
      ),
    enabled: Boolean(periodo),
  });

  const componente = useMemo(
    () => cobertura.data?.data.find((fila) => fila.idComponente === idComponente),
    [cobertura.data, idComponente],
  );

  const evaluar = useMutation({
    mutationFn: (cuerpo: Record<string, unknown>) =>
      api<Evaluacion>('/api/v1/asignaciones/evaluar', { method: 'POST', body: JSON.stringify(cuerpo) }),
    onSuccess: (respuesta) => {
      setEvaluacion(respuesta);
      setAviso(null);
    },
    onError: (error) => setAviso(mensajeError(error)),
  });
  const confirmar = useMutation({
    mutationFn: (cuerpo: Record<string, unknown>) =>
      api<Evaluacion>('/api/v1/asignaciones', { method: 'POST', body: JSON.stringify(cuerpo) }),
    onSuccess: async (respuesta) => {
      setEvaluacion(respuesta);
      setAviso(`Asignación confirmada. El servidor registró ${respuesta.horasAsignadas} horas.`);
      await cliente.invalidateQueries({ queryKey: ['cobertura-asignacion'] });
      await cliente.invalidateQueries({ queryKey: ['asignaciones'] });
    },
    onError: (error) => setAviso(mensajeError(error)),
  });

  function cuerpo() {
    if (!formulario.current || !componente) {
      return null;
    }
    const datos = new FormData(formulario.current);
    const base = {
      idSeccion: componente?.idSeccion,
      idComponente,
      idDocente: String(datos.get('idDocente') ?? idDocente),
      observacion: String(datos.get('observacion') ?? ''),
      bloques: [
        {
          diaSemana: Number(datos.get('diaSemana')),
          horaInicio: String(datos.get('horaInicio') ?? ''),
          horaFin: String(datos.get('horaFin') ?? ''),
          aula: String(datos.get('aula') ?? '').trim() || undefined,
        },
      ],
    };
    if (puedeExceptuar && usarExcepcion && motivoExcepcion.trim().length >= 10) {
      return {
        ...base,
        excepciones: [{ tipo: tipoExcepcion, motivo: motivoExcepcion.trim() }],
      };
    }
    return base;
  }

  const resumen = cobertura.data?.resumen;

  return (
    <div>
      <PageHeader
        modulo="Asignación de carga"
        titulo="Asignación de Carga Lectiva Docente"
        descripcion="Las horas las calcula el servidor desde el componente. Una alerta pendiente o una advertencia no se convierten en aprobación."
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
        {veCobertura ? (
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              ['Horas requeridas', resumen?.horasRequeridas],
              ['Horas cubiertas', resumen?.horasCubiertas],
              ['Secciones cubiertas', resumen?.seccionesCubiertas],
              ['Secciones sin cobertura', resumen?.seccionesSinCobertura],
            ].map(([etiqueta, valor]) => (
              <div key={String(etiqueta)} className="rounded border border-outline-variant bg-white p-3">
                <p className="text-[11px] font-bold uppercase tracking-wider text-outline">{etiqueta}</p>
                <p className="text-[22px] font-bold">{valor ?? '—'}</p>
              </div>
            ))}
          </div>
        ) : null}
        <Aviso texto={aviso} />
        {puedeCrear && veCobertura ? (
          <form
            ref={formulario}
            className="grid grid-cols-1 gap-3 rounded border border-outline-variant bg-white p-4 md:grid-cols-3"
            onSubmit={(evento) => evento.preventDefault()}
          >
            <Campo etiqueta="Componente">
              <select className={inputClase} value={idComponente} onChange={(evento) => { setIdComponente(evento.target.value); setEvaluacion(null); }} required>
                <option value="">Seleccione</option>
                {(cobertura.data?.data ?? []).filter((fila) => fila.seccionCompleta && fila.demandaDocumentada).map((fila) => (
                  <option key={fila.idComponente} value={fila.idComponente}>
                    {fila.codigoAsignatura} {fila.asignatura} {fila.seccion} · {fila.tipo} · {fila.horasCubiertas}/{fila.horasRequeridas} h
                  </option>
                ))}
              </select>
            </Campo>
            <DocenteAutocomplete
              valor={idDocente}
              onChange={(id) => setIdDocente(id)}
              requerido
            />
            <Campo etiqueta="Día">
              <select className={inputClase} name="diaSemana" defaultValue="1">
                {DIAS.slice(1).map((dia, indice) => (
                  <option key={dia} value={indice + 1}>{dia}</option>
                ))}
              </select>
            </Campo>
            <Campo etiqueta="Hora de inicio">
              <input className={inputClase} name="horaInicio" type="time" required defaultValue="08:00" />
            </Campo>
            <Campo etiqueta="Hora de fin">
              <input className={inputClase} name="horaFin" type="time" required defaultValue="10:00" />
            </Campo>
            <Campo etiqueta="Aula / ambiente">
              <input className={inputClase} name="aula" maxLength={60} placeholder="Ej. Aula 301 o Lab. Bioquímica" />
            </Campo>
            <Campo etiqueta="Observación">
              <input className={inputClase} name="observacion" maxLength={500} />
            </Campo>
            {puedeExceptuar ? (
              <div className="md:col-span-3 space-y-2 rounded border border-amber-200 bg-amber-50/60 p-3">
                <label className="flex items-center gap-2 text-[13px] font-medium">
                  <input
                    type="checkbox"
                    checked={usarExcepcion}
                    onChange={(evento) => setUsarExcepcion(evento.target.checked)}
                  />
                  Registrar excepción autorizada (RF-020)
                </label>
                {usarExcepcion ? (
                  <div className="grid gap-3 md:grid-cols-2">
                    <Campo etiqueta="Tipo de excepción">
                      <select
                        className={inputClase}
                        value={tipoExcepcion}
                        onChange={(evento) =>
                          setTipoExcepcion(evento.target.value as (typeof TIPOS_EXCEPCION)[number]['codigo'])
                        }
                      >
                        {TIPOS_EXCEPCION.map((item) => (
                          <option key={item.codigo} value={item.codigo}>
                            {item.etiqueta}
                          </option>
                        ))}
                      </select>
                    </Campo>
                    <Campo etiqueta="Motivo documentado (mín. 10 caracteres)">
                      <input
                        className={inputClase}
                        value={motivoExcepcion}
                        onChange={(evento) => setMotivoExcepcion(evento.target.value)}
                        minLength={10}
                        maxLength={500}
                        placeholder="Justificación y autorizador institucional"
                      />
                    </Campo>
                  </div>
                ) : null}
              </div>
            ) : null}
            <div className="flex flex-wrap items-end gap-2 md:col-span-3">
              <Boton tipo="button" variante="secundario" onClick={() => { const envio = cuerpo(); if (envio) evaluar.mutate(envio); }}>Evaluar</Boton>
              <Boton tipo="button" disabled={confirmar.isPending || evaluacion?.puedeConfirmar === false} onClick={() => { const envio = cuerpo(); if (envio) confirmar.mutate(envio); }}>
                Confirmar
              </Boton>
              <p className="text-[12px] text-on-surface-variant">
                Horas que registrará el servidor: {evaluacion ? evaluacion.horasAsignadas : componente?.horasRequeridas ?? '—'}
              </p>
            </div>
          </form>
        ) : null}
        {evaluacion ? (
          <div className="space-y-2">
            {evaluacion.alertas.map((alerta) => (
              <div key={`${alerta.codigo}-${alerta.nivel}`} className={`rounded border px-3 py-2 text-[13px] ${COLOR[alerta.nivel]}`}>
                <strong>{alerta.nivel}.</strong> {alerta.mensaje}
              </div>
            ))}
          </div>
        ) : null}
        <Tabla columnas={['Docente', 'Asignatura', 'Sección', 'Tipo', 'Horas', 'Bloque / aula', 'Alertas']}>
          {(asignaciones.data?.data ?? []).length === 0 ? (
            <FilaVacia columnas={7} texto="No hay asignaciones activas en el periodo." />
          ) : (
            asignaciones.data?.data.map((fila) => (
              <tr key={fila.idAsignacion} className="border-b border-outline-variant/60">
                <td className="px-3 py-2">{fila.docente} <span className="font-mono text-primary">{fila.codigoDocente}</span></td>
                <td className="px-3 py-2"><span className="font-mono text-primary">{fila.codigoAsignatura}</span> {fila.asignatura}</td>
                <td className="px-3 py-2">{fila.seccion}</td>
                <td className="px-3 py-2">{fila.tipo}</td>
                <td className="px-3 py-2">{fila.horasAsignadas}</td>
                <td className="px-3 py-2">{fila.bloques.map((bloque) => `${DIAS[bloque.diaSemana]} ${bloque.horaInicio}–${bloque.horaFin}${bloque.aula ? ` · ${bloque.aula}` : ''}`).join(', ')}</td>
                <td className="px-3 py-2">{fila.alertas.map((alerta) => alerta.nivel).join(', ') || 'Sin alertas'}</td>
              </tr>
            ))
          )}
        </Tabla>
        <Paginacion
          page={asignaciones.data?.meta.page ?? page}
          pageSize={asignaciones.data?.meta.pageSize ?? pageSize}
          total={asignaciones.data?.meta.total ?? 0}
          totalPages={asignaciones.data?.meta.totalPages ?? 0}
          onPage={setPage}
          onPageSize={(size) => {
            setPageSize(size);
            setPage(1);
          }}
        />
      </div>
    </div>
  );
}
