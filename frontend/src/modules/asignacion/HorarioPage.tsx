import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api, Pagina, tienePermiso } from '../../shared/api/client';
import { useAuth } from '../../shared/auth/AuthProvider';
import { DocenteAutocomplete } from '../../shared/components/DocenteAutocomplete';
import { Campo, PageHeader, inputClase } from '../../shared/components/ui';
import { usePeriodos } from '../../shared/hooks/usePeriodos';
import { useState } from 'react';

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
}

const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
const HORA_INICIO = 7;
const HORA_FIN = 20;
const PX_HORA = 64;

function minutos(hora: string): number {
  const [h, m] = hora.split(':').map(Number);
  return h * 60 + m;
}

function estiloBloque(inicio: string, fin: string) {
  const desde = minutos(inicio) - HORA_INICIO * 60;
  const hasta = minutos(fin) - HORA_INICIO * 60;
  return {
    top: `${(desde / 60) * PX_HORA}px`,
    height: `${Math.max(((hasta - desde) / 60) * PX_HORA - 4, 28)}px`,
  };
}

export function HorarioPage() {
  const { sesion } = useAuth();
  const veTodos = tienePermiso(sesion?.permisos, 'asignaciones:leer');
  const { periodos, periodo, setIdPeriodo, sinVigente } = usePeriodos('periodos-horario');
  const [idDocente, setIdDocente] = useState('');

  const asignaciones = useQuery({
    queryKey: ['asignaciones', 'horario', periodo, idDocente],
    queryFn: () => {
      const filtro = idDocente ? `&idDocente=${idDocente}` : '';
      return api<Pagina<Asignacion>>(`/api/v1/asignaciones?pageSize=100&idPeriodo=${periodo}${filtro}`);
    },
    enabled: Boolean(periodo) && (!veTodos || Boolean(idDocente)),
  });

  const eventos = useMemo(() => {
    const lista: {
      key: string;
      dia: number;
      inicio: string;
      fin: string;
      aula: string | null;
      codigo: string;
      asignatura: string;
      tipo: string;
      seccion: string;
      docente: string;
    }[] = [];
    for (const fila of asignaciones.data?.data ?? []) {
      for (const bloque of fila.bloques) {
        lista.push({
          key: `${fila.idAsignacion}-${bloque.diaSemana}-${bloque.horaInicio}`,
          dia: bloque.diaSemana,
          inicio: bloque.horaInicio,
          fin: bloque.horaFin,
          aula: bloque.aula,
          codigo: fila.codigoAsignatura,
          asignatura: fila.asignatura,
          tipo: fila.tipo,
          seccion: fila.seccion,
          docente: fila.docente,
        });
      }
    }
    return lista;
  }, [asignaciones.data]);

  const horas = Array.from({ length: HORA_FIN - HORA_INICIO }, (_, i) => HORA_INICIO + i);
  const titulo = veTodos ? 'Horario de carga lectiva' : 'Mi horario semanal';
  const listo = !veTodos || Boolean(idDocente);

  return (
    <div>
      <PageHeader
        modulo="Horario"
        titulo={titulo}
        descripcion="Vista semanal de los bloques asignados. La teoría y la práctica pueden figurar en ambientes distintos."
        accion={null}
      />
      <div className="space-y-4 p-6">
        <div className="flex flex-wrap gap-3">
          <Campo etiqueta="Periodo">
            <select className={inputClase} value={periodo} onChange={(e) => setIdPeriodo(e.target.value)}>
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
          {veTodos ? (
            <div className="min-w-[280px] flex-1">
              <DocenteAutocomplete
                valor={idDocente}
                onChange={(id) => setIdDocente(id)}
                etiqueta="Docente"
              />
            </div>
          ) : null}
        </div>

        {!listo ? (
          <p className="rounded border border-outline-variant bg-white px-4 py-8 text-center text-[13px] text-on-surface-variant">
            Busca y selecciona un docente para consultar su horario.
          </p>
        ) : (
          <div className="overflow-x-auto rounded border border-outline-variant bg-white shadow-sm">
            <div className="grid min-w-[960px]" style={{ gridTemplateColumns: '72px repeat(7, 1fr)' }}>
              <div className="sticky left-0 z-10 border-b border-r border-emerald-800 bg-emerald-700" />
              {DIAS.map((dia) => (
                <div
                  key={dia}
                  className="border-b border-r border-emerald-800 bg-emerald-700 px-2 py-2.5 text-center text-[12px] font-bold text-white last:border-r-0"
                >
                  {dia}
                </div>
              ))}
              <div
                className="relative border-r border-outline-variant bg-surface-container-low"
                style={{ height: (HORA_FIN - HORA_INICIO) * PX_HORA }}
              >
                {horas.map((hora) => (
                  <div
                    key={hora}
                    className="absolute left-0 right-0 border-t border-outline-variant/70 px-1 text-[11px] font-semibold text-on-surface-variant"
                    style={{ top: (hora - HORA_INICIO) * PX_HORA }}
                  >
                    {String(hora).padStart(2, '0')}:00
                  </div>
                ))}
              </div>
              {DIAS.map((_, indice) => {
                const dia = indice + 1;
                const delDia = eventos.filter((evento) => evento.dia === dia);
                return (
                  <div
                    key={dia}
                    className="relative border-r border-outline-variant last:border-r-0"
                    style={{ height: (HORA_FIN - HORA_INICIO) * PX_HORA }}
                  >
                    {horas.map((hora) => (
                      <div
                        key={hora}
                        className="absolute left-0 right-0 border-t border-outline-variant/50"
                        style={{ top: (hora - HORA_INICIO) * PX_HORA, height: PX_HORA }}
                      />
                    ))}
                    {delDia.map((evento) => (
                      <div
                        key={evento.key}
                        className="absolute left-1 right-1 overflow-hidden rounded border border-orange-600/30 bg-orange-500 px-1.5 py-1 text-white shadow-sm"
                        style={estiloBloque(evento.inicio, evento.fin)}
                        title={`${evento.asignatura} · ${evento.tipo} · ${evento.aula ?? 'Sin aula'}`}
                      >
                        <div className="flex items-start justify-between gap-1 text-[10px] font-bold leading-tight">
                          <span className="truncate">{evento.codigo}</span>
                          {evento.aula ? <span className="shrink-0 rounded bg-white/20 px-1">{evento.aula}</span> : null}
                        </div>
                        <p className="mt-0.5 line-clamp-2 text-[11px] font-semibold leading-tight">{evento.asignatura}</p>
                        <p className="text-[10px] text-orange-50">
                          {evento.tipo} · Sec. {evento.seccion}
                        </p>
                        <p className="text-[10px] text-orange-50">
                          {evento.inicio} – {evento.fin}
                        </p>
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {listo && eventos.length === 0 ? (
          <p className="text-[13px] text-on-surface-variant">No hay bloques asignados en este periodo para la selección actual.</p>
        ) : null}
      </div>
    </div>
  );
}
