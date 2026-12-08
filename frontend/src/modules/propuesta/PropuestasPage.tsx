import { FormEvent, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, Pagina, tienePermiso } from '../../shared/api/client';
import { useAuth } from '../../shared/auth/AuthProvider';
import { Aviso, Boton, Campo, FilaVacia, PageHeader, Paginacion, Tabla, inputClase, mensajeError } from '../../shared/components/ui';
import { usePeriodos } from '../../shared/hooks/usePeriodos';
interface VersionCorta {
  idVersion: string;
  numero: number;
  estado: string;
  resumen: { horasRequeridas: number; horasCubiertas: number; horasAsignadas: number; bloqueosSinExcepcion: number };
}
interface Propuesta {
  idPropuesta: string;
  codigo: string;
  titulo: string;
  periodo: string;
  estadoActual: string;
  versiones: VersionCorta[];
}
interface VersionDetalle extends VersionCorta {
  responsable: string;
  revision: { dictamen: string; comentario: string; revisor: string; observaciones: string[] } | null;
  decision: { resultado: string; motivo: string; decididoPor: string } | null;
  asignaciones: { codigoDocente: string; docente: string; codigoAsignatura: string; seccion: string; tipo: string; horasAsignadas: number; alertas: { nivel: string }[] }[];
}
interface Detalle extends Propuesta {
  versiones: VersionDetalle[];
}

const ESTADO: Record<string, string> = {
  BORRADOR: 'Borrador',
  EN_REVISION: 'En revisión',
  OBSERVADA: 'Observada',
  REVISADA: 'Revisada',
  APROBADA: 'Aprobada',
  RECHAZADA: 'Rechazada',
};

export function PropuestasPage() {
  const { sesion } = useAuth();
  const cliente = useQueryClient();
  const puedeCrear = tienePermiso(sesion?.permisos, 'propuestas:crear');
  const puedeEnviar = tienePermiso(sesion?.permisos, 'propuestas:enviar');
  const puedeRevisar = tienePermiso(sesion?.permisos, 'revisiones:registrar');
  const puedeDecidir = tienePermiso(sesion?.permisos, 'decisiones:registrar');
  const { periodos, periodo, setIdPeriodo, codigoVigente, sinVigente } = usePeriodos('periodos-propuestas');
  const [seleccion, setSeleccion] = useState('');
  const [aviso, setAviso] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const tituloPorDefecto = codigoVigente
    ? `Propuesta de carga lectiva ${codigoVigente}`
    : 'Propuesta de carga lectiva';

  const lista = useQuery({
    queryKey: ['propuestas', periodo, page, pageSize],
    queryFn: () =>
      api<Pagina<Propuesta>>(
        `/api/v1/propuestas?page=${page}&pageSize=${pageSize}&idPeriodo=${periodo}`,
      ),
    enabled: Boolean(periodo),
  });
  const detalle = useQuery({
    queryKey: ['propuesta', seleccion],
    queryFn: () => api<Detalle>(`/api/v1/propuestas/${seleccion}`),
    enabled: Boolean(seleccion),
  });
  const actual = detalle.data;
  const version = actual?.versiones[actual.versiones.length - 1];

  function invalidar(respuesta: Detalle) {
    setSeleccion(respuesta.idPropuesta);
    setAviso(null);
    return Promise.all([
      cliente.invalidateQueries({ queryKey: ['propuestas'] }),
      cliente.invalidateQueries({ queryKey: ['propuesta', respuesta.idPropuesta] }),
    ]);
  }
  const crear = useMutation({
    mutationFn: (cuerpo: { idPeriodo: string; titulo: string }) =>
      api<Detalle>('/api/v1/propuestas', { method: 'POST', body: JSON.stringify(cuerpo) }),
    onSuccess: (respuesta) => invalidar(respuesta),
    onError: (error) => setAviso(mensajeError(error)),
  });
  const operar = useMutation({
    mutationFn: (ruta: string) => api<Detalle>(ruta, { method: 'POST' }),
    onSuccess: (respuesta) => invalidar(respuesta),
    onError: (error) => setAviso(mensajeError(error)),
  });
  const dictaminar = useMutation({
    mutationFn: (cuerpo: { ruta: string; body: unknown }) =>
      api<Detalle>(cuerpo.ruta, { method: 'POST', body: JSON.stringify(cuerpo.body) }),
    onSuccess: (respuesta) => invalidar(respuesta),
    onError: (error) => setAviso(mensajeError(error)),
  });

  function enviarRevision(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!actual || !version) {
      return;
    }
    const datos = new FormData(evento.currentTarget);
    const observaciones = String(datos.get('observaciones') ?? '')
      .split('\n')
      .map((linea) => linea.trim())
      .filter(Boolean);
    dictaminar.mutate({
      ruta: `/api/v1/propuestas/${actual.idPropuesta}/versiones/${version.idVersion}/revision`,
      body: {
        dictamen: String(datos.get('dictamen')),
        comentario: String(datos.get('comentario') ?? ''),
        observaciones,
      },
    });
  }

  function enviarDecision(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!actual || !version) {
      return;
    }
    const datos = new FormData(evento.currentTarget);
    dictaminar.mutate({
      ruta: `/api/v1/propuestas/${actual.idPropuesta}/versiones/${version.idVersion}/decision`,
      body: { resultado: String(datos.get('resultado')), motivo: String(datos.get('motivo') ?? '') },
    });
  }

  return (
    <div>
      <PageHeader
        modulo="Propuestas"
        titulo="Propuesta de carga lectiva"
        descripcion="Cada versión conserva su instantánea. Enviarla la congela. Aprobar solo procede si esa misma versión tiene revisión conforme."
        accion={null}
      />
      <div className="space-y-4 p-6">
        <div className="grid gap-3 md:grid-cols-2">
          <Campo etiqueta="Periodo">
            <select className={inputClase} value={periodo} onChange={(evento) => { setIdPeriodo(evento.target.value); setSeleccion(''); }}>
              {sinVigente && periodos.length === 0 ? (
                <option value="">No hay un periodo académico vigente configurado</option>
              ) : null}
              {periodos.map((fila) => (
                <option key={fila.idPeriodo} value={fila.idPeriodo}>
                  {fila.codigo}
                  {fila.estado === 'ACTIVO' ? ' (vigente)' : ''}
                </option>
              ))}
            </select>
          </Campo>
          {puedeCrear ? (
            <form
              className="flex items-end gap-2"
              onSubmit={(evento) => {
                evento.preventDefault();
                const titulo = String(new FormData(evento.currentTarget).get('titulo') ?? '').trim();
                if (periodo && titulo) {
                  crear.mutate({ idPeriodo: periodo, titulo });
                }
              }}
            >
              <Campo etiqueta="Nueva propuesta">
                <input
                  className={inputClase}
                  name="titulo"
                  required
                  minLength={5}
                  maxLength={160}
                  key={tituloPorDefecto}
                  defaultValue={tituloPorDefecto}
                />
              </Campo>
              <Boton tipo="submit">Crear</Boton>
            </form>
          ) : null}
        </div>
        <Aviso texto={aviso ?? (lista.isError ? mensajeError(lista.error) : null)} />
        <Tabla columnas={['Código', 'Título', 'Estado', 'Versiones', '']}>
          {(lista.data?.data ?? []).length === 0 ? (
            <FilaVacia columnas={5} texto="No hay propuestas en el periodo. Créela a partir de las asignaciones activas." />
          ) : (
            lista.data?.data.map((fila) => (
              <tr key={fila.idPropuesta} className="border-b border-outline-variant/60">
                <td className="px-3 py-2 font-mono text-primary">{fila.codigo}</td>
                <td className="px-3 py-2">{fila.titulo}</td>
                <td className="px-3 py-2">{ESTADO[fila.estadoActual] ?? fila.estadoActual}</td>
                <td className="px-3 py-2">{fila.versiones.length}</td>
                <td className="px-3 py-2">
                  <button type="button" className="text-[12px] font-semibold text-primary" onClick={() => setSeleccion(fila.idPropuesta)}>Abrir</button>
                </td>
              </tr>
            ))
          )}
        </Tabla>
        <Paginacion
          page={lista.data?.meta.page ?? page}
          pageSize={lista.data?.meta.pageSize ?? pageSize}
          total={lista.data?.meta.total ?? 0}
          totalPages={lista.data?.meta.totalPages ?? 0}
          onPage={setPage}
          onPageSize={(size) => {
            setPageSize(size);
            setPage(1);
          }}
        />
        {actual && version ? (
          <section className="space-y-3 rounded border border-outline-variant bg-white p-4">
            <h2 className="text-[15px] font-bold">{actual.codigo} · versión {version.numero} · {ESTADO[version.estado]}</h2>
            <p className="text-[12px] text-on-surface-variant">
              Horas cubiertas {version.resumen.horasCubiertas} de {version.resumen.horasRequeridas}. Asignadas {version.resumen.horasAsignadas}. Bloqueos sin excepción {version.resumen.bloqueosSinExcepcion}.
            </p>
            <Tabla columnas={['Versión', 'Estado', 'Requeridas', 'Cubiertas', 'Asignadas']}>
              {actual.versiones.map((item) => (
                <tr key={item.idVersion} className="border-b border-outline-variant/60">
                  <td className="px-3 py-2">{item.numero}</td>
                  <td className="px-3 py-2">{ESTADO[item.estado]}</td>
                  <td className="px-3 py-2">{item.resumen.horasRequeridas}</td>
                  <td className="px-3 py-2">{item.resumen.horasCubiertas}</td>
                  <td className="px-3 py-2">{item.resumen.horasAsignadas}</td>
                </tr>
              ))}
            </Tabla>
            {version.revision ? (
              <p className="text-[13px]"><strong>{version.revision.dictamen}.</strong> {version.revision.comentario} {version.revision.observaciones.join(' ')}</p>
            ) : null}
            {version.decision ? (
              <p className="text-[13px]"><strong>{version.decision.resultado}.</strong> {version.decision.motivo} — {version.decision.decididoPor}</p>
            ) : null}
            <div className="flex flex-wrap gap-2">
              {puedeCrear && version.estado === 'BORRADOR' ? (
                <Boton tipo="button" variante="secundario" onClick={() => operar.mutate(`/api/v1/propuestas/${actual.idPropuesta}/versiones/${version.idVersion}/instantanea`)}>
                  Actualizar instantánea
                </Boton>
              ) : null}
              {puedeEnviar && version.estado === 'BORRADOR' ? (
                <Boton tipo="button" onClick={() => operar.mutate(`/api/v1/propuestas/${actual.idPropuesta}/versiones/${version.idVersion}/enviar`)}>
                  Enviar a revisión
                </Boton>
              ) : null}
              {puedeCrear && (version.estado === 'OBSERVADA' || version.estado === 'RECHAZADA') ? (
                <Boton tipo="button" onClick={() => operar.mutate(`/api/v1/propuestas/${actual.idPropuesta}/versiones`)}>
                  Nueva versión
                </Boton>
              ) : null}
            </div>
            {puedeRevisar && version.estado === 'EN_REVISION' ? (
              <form className="grid gap-3 md:grid-cols-2" onSubmit={enviarRevision}>
                <Campo etiqueta="Dictamen">
                  <select className={inputClase} name="dictamen" defaultValue="CONFORME">
                    <option value="CONFORME">Conforme</option>
                    <option value="OBSERVADA">Observada</option>
                  </select>
                </Campo>
                <Campo etiqueta="Comentario">
                  <input className={inputClase} name="comentario" required minLength={10} placeholder="Fundamento del dictamen" />
                </Campo>
                <Campo etiqueta="Observaciones, una por línea">
                  <textarea className={`${inputClase} h-20 py-2`} name="observaciones" />
                </Campo>
                <div className="flex items-end"><Boton tipo="submit">Registrar dictamen</Boton></div>
              </form>
            ) : null}
            {puedeDecidir && version.estado === 'REVISADA' ? (
              <form className="grid gap-3 md:grid-cols-2" onSubmit={enviarDecision}>
                <Campo etiqueta="Decisión de esta versión">
                  <select className={inputClase} name="resultado" defaultValue="APROBADA">
                    <option value="APROBADA">Aprobar</option>
                    <option value="RECHAZADA">Rechazar</option>
                  </select>
                </Campo>
                <Campo etiqueta="Motivo">
                  <input className={inputClase} name="motivo" required minLength={10} placeholder="El motivo queda en la decisión" />
                </Campo>
                <Boton tipo="submit">Registrar decisión</Boton>
              </form>
            ) : null}
          </section>
        ) : null}
      </div>
    </div>
  );
}
