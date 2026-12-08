import { FormEvent, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, Pagina, tienePermiso } from '../../shared/api/client';
import { useAuth } from '../../shared/auth/AuthProvider';
import { DocenteAutocomplete } from '../../shared/components/DocenteAutocomplete';
import { Aviso, Boton, Campo, FilaVacia, Modal, PageHeader, Paginacion, Tabla, inputClase, mensajeError } from '../../shared/components/ui';
import { usePaginacionLocal } from '../../shared/hooks/usePaginacionLocal';
import { usePeriodos } from '../../shared/hooks/usePeriodos';

interface Fuente {
  idFuente: string;
  codigo: string | null;
  descripcion: string;
}
interface Franja {
  idDisponibilidad: string;
  docente: string;
  codigoDocente: string;
  diaSemana: number;
  horaInicio: string;
  horaFin: string;
  fechaInicioVigencia: string;
  fechaFinVigencia: string | null;
  sustento: string;
  fuente: { codigo: string | null; descripcion: string } | null;
}
interface Consulta {
  situacion: 'DOCUMENTADA' | 'SIN_SUSTENTO' | 'NO_DOCUMENTADA' | null;
  mensaje: string | null;
  data: Franja[];
  meta: { page: number; pageSize: number; total: number; totalPages: number };
}
interface Cobertura {
  resumen: { documentada: number; sinSustento: number; noDocumentada: number };
  data: { idDocente: string; docente: string; codigoDocente: string; franjas: number; situacion: string; dedicacion: string }[];
}

const DIAS = ['', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
const SITUACION: Record<string, string> = {
  DOCUMENTADA: 'Documentada',
  SIN_SUSTENTO: 'Sin sustento',
  NO_DOCUMENTADA: 'No documentada',
};

export function DisponibilidadPage() {
  const { sesion } = useAuth();
  const veTodos = tienePermiso(sesion?.permisos, 'disponibilidades:leer');
  const puedeEditar = tienePermiso(sesion?.permisos, 'disponibilidades:crear');
  const cliente = useQueryClient();
  const { periodos, periodo, setIdPeriodo } = usePeriodos('periodos-disponibilidad');
  const [idDocente, setIdDocente] = useState('');
  const [idDocenteForm, setIdDocenteForm] = useState('');
  const [diaSemana, setDiaSemana] = useState('');
  const [hora, setHora] = useState('');
  const [abierto, setAbierto] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const fuentes = useQuery({
    queryKey: ['fuentes', 'DISPONIBILIDAD'],
    queryFn: () => api<Pagina<Fuente>>('/api/v1/fuentes?tipo=DISPONIBILIDAD&pageSize=20'),
    enabled: puedeEditar,
  });

  const params = new URLSearchParams({
    page: String(page),
    pageSize: String(pageSize),
  });
  if (periodo) params.set('idPeriodo', periodo);
  if (idDocente) params.set('idDocente', idDocente);
  if (diaSemana) params.set('diaSemana', diaSemana);
  if (hora) params.set('hora', hora);

  const consulta = useQuery({
    queryKey: ['disponibilidades', periodo, idDocente, diaSemana, hora, page, pageSize],
    queryFn: () => api<Consulta>(`/api/v1/disponibilidades?${params.toString()}`),
    enabled: Boolean(periodo),
  });
  const cobertura = useQuery({
    queryKey: ['cobertura', periodo],
    queryFn: () => api<Cobertura>(`/api/v1/disponibilidades/cobertura?idPeriodo=${periodo}`),
    enabled: veTodos && Boolean(periodo),
  });

  const crear = useMutation({
    mutationFn: (cuerpo: Record<string, unknown>) =>
      api('/api/v1/disponibilidades', { method: 'POST', body: JSON.stringify(cuerpo) }),
    onSuccess: async () => {
      setAbierto(false);
      setAviso(null);
      await cliente.invalidateQueries({ queryKey: ['disponibilidades'] });
      await cliente.invalidateQueries({ queryKey: ['cobertura'] });
    },
    onError: (error) => setAviso(mensajeError(error)),
  });

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const datos = new FormData(evento.currentTarget);
    const idFuente = String(datos.get('idFuente') ?? '');
    crear.mutate({
      idDocente: idDocenteForm || idDocente,
      idPeriodo: periodo,
      diaSemana: Number(datos.get('diaSemana')),
      horaInicio: String(datos.get('horaInicio') ?? ''),
      horaFin: String(datos.get('horaFin') ?? ''),
      fechaInicioVigencia: String(datos.get('fechaInicioVigencia') ?? ''),
      fechaFinVigencia: String(datos.get('fechaFinVigencia') ?? ''),
      ...(idFuente ? { idFuente } : {}),
    });
  }

  const resumen = cobertura.data?.resumen;
  const coberturaPag = usePaginacionLocal(cobertura.data?.data ?? [], 10);

  return (
    <div>
      <PageHeader
        modulo="Disponibilidad docente"
        titulo="Disponibilidad Docente y Horarios Declarados"
        descripcion="La consulta muestra franjas registradas. Si no hay franjas, el docente figura como no documentado."
        accion={
          puedeEditar ? (
            <Boton onClick={() => setAbierto(true)}>
              <span className="material-symbols-outlined text-[18px]">add_circle</span>
              Registrar franja
            </Boton>
          ) : null
        }
      />
      <div className="space-y-4 p-6">
        <div className="flex flex-wrap items-end gap-3">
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
          {veTodos ? (
            <div className="min-w-[260px]">
              <DocenteAutocomplete
                valor={idDocente}
                onChange={(id) => {
                  setIdDocente(id);
                  setPage(1);
                }}
              />
            </div>
          ) : null}
          <Campo etiqueta="Día">
            <select
              className={inputClase}
              value={diaSemana}
              onChange={(evento) => {
                setDiaSemana(evento.target.value);
                setPage(1);
              }}
            >
              <option value="">Cualquiera</option>
              {DIAS.slice(1).map((dia, indice) => (
                <option key={dia} value={indice + 1}>{dia}</option>
              ))}
            </select>
          </Campo>
          <Campo etiqueta="Hora">
            <input
              className={inputClase}
              type="time"
              value={hora}
              onChange={(evento) => {
                setHora(evento.target.value);
                setPage(1);
              }}
            />
          </Campo>
        </div>
        {veTodos ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              ['Documentada', resumen?.documentada],
              ['Sin sustento', resumen?.sinSustento],
              ['No documentada', resumen?.noDocumentada],
            ].map(([etiqueta, valor]) => (
              <div key={String(etiqueta)} className="rounded border border-outline-variant bg-white p-3">
                <p className="text-[11px] font-bold uppercase tracking-wider text-outline">{etiqueta}</p>
                <p className="text-[22px] font-bold">{valor ?? '—'}</p>
              </div>
            ))}
          </div>
        ) : null}
        <Aviso texto={aviso} />
        <Tabla columnas={['Docente', 'Día', 'Inicio', 'Fin', 'Vigencia', 'Sustento']}>
          {(consulta.data?.data ?? []).length === 0 ? (
            <FilaVacia columnas={6} texto={consulta.data?.situacion === 'NO_DOCUMENTADA' ? 'No documentada.' : 'No hay franjas para el filtro.'} />
          ) : (
            consulta.data?.data.map((fila) => (
              <tr key={fila.idDisponibilidad} className="border-b border-outline-variant/60">
                <td className="px-3 py-2">{fila.docente} <span className="font-mono text-primary">{fila.codigoDocente}</span></td>
                <td className="px-3 py-2">{DIAS[fila.diaSemana]}</td>
                <td className="px-3 py-2">{fila.horaInicio}</td>
                <td className="px-3 py-2">{fila.horaFin}</td>
                <td className="px-3 py-2">{fila.fechaInicioVigencia} — {fila.fechaFinVigencia ?? 'abierta'}</td>
                <td className="px-3 py-2">{fila.fuente?.codigo ?? 'Sin fuente'}</td>
              </tr>
            ))
          )}
        </Tabla>
        <Paginacion
          page={consulta.data?.meta.page ?? page}
          pageSize={consulta.data?.meta.pageSize ?? pageSize}
          total={consulta.data?.meta.total ?? 0}
          totalPages={consulta.data?.meta.totalPages ?? 0}
          onPage={setPage}
          onPageSize={(size) => {
            setPageSize(size);
            setPage(1);
          }}
        />
        {veTodos && cobertura.data ? (
          <>
            <Tabla columnas={['Docente', 'Dedicación', 'Franjas', 'Situación']}>
              {coberturaPag.data.map((fila) => (
                <tr key={fila.idDocente} className="border-b border-outline-variant/60">
                  <td className="px-3 py-2">{fila.docente} <span className="font-mono text-primary">{fila.codigoDocente}</span></td>
                  <td className="px-3 py-2">{fila.dedicacion}</td>
                  <td className="px-3 py-2">{fila.franjas}</td>
                  <td className="px-3 py-2">{SITUACION[fila.situacion] ?? fila.situacion}</td>
                </tr>
              ))}
            </Tabla>
            <Paginacion
              page={coberturaPag.page}
              pageSize={coberturaPag.pageSize}
              total={coberturaPag.total}
              totalPages={coberturaPag.totalPages}
              onPage={coberturaPag.setPage}
              onPageSize={coberturaPag.setPageSize}
            />
          </>
        ) : null}
      </div>
      <Modal titulo="Registrar franja" abierto={abierto} onCerrar={() => setAbierto(false)}>
        <form className="grid grid-cols-1 gap-3 sm:grid-cols-2" onSubmit={enviar}>
          {veTodos ? (
            <div className="sm:col-span-2">
              <DocenteAutocomplete
                valor={idDocenteForm || idDocente}
                onChange={(id) => setIdDocenteForm(id)}
                requerido
              />
            </div>
          ) : null}
          <Campo etiqueta="Día">
            <select className={inputClase} name="diaSemana" required defaultValue="1">
              {DIAS.slice(1).map((dia, indice) => (
                <option key={dia} value={indice + 1}>{dia}</option>
              ))}
            </select>
          </Campo>
          <Campo etiqueta="Hora de inicio">
            <input className={inputClase} name="horaInicio" type="time" required defaultValue="08:00" />
          </Campo>
          <Campo etiqueta="Hora de fin">
            <input className={inputClase} name="horaFin" type="time" required defaultValue="12:00" />
          </Campo>
          <Campo etiqueta="Vigencia desde">
            <input className={inputClase} name="fechaInicioVigencia" type="date" required />
          </Campo>
          <Campo etiqueta="Vigencia hasta">
            <input className={inputClase} name="fechaFinVigencia" type="date" required />
          </Campo>
          <div className="sm:col-span-2">
            <Campo etiqueta="Fuente">
              <select className={inputClase} name="idFuente" defaultValue="">
                <option value="">Sin fuente: la franja no queda documentada</option>
                {(fuentes.data?.data ?? []).map((fuente) => (
                  <option key={fuente.idFuente} value={fuente.idFuente}>{fuente.codigo} — {fuente.descripcion}</option>
                ))}
              </select>
            </Campo>
          </div>
          <div className="sm:col-span-2">
            <Boton tipo="submit" disabled={crear.isPending}>Guardar franja</Boton>
          </div>
        </form>
      </Modal>
    </div>
  );
}
