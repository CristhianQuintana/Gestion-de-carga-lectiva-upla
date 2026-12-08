import { FormEvent, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, Pagina, tienePermiso } from '../../shared/api/client';
import { useAuth } from '../../shared/auth/AuthProvider';
import { Aviso, Boton, Campo, FilaVacia, Modal, PageHeader, Paginacion, Tabla, inputClase, mensajeError } from '../../shared/components/ui';
import { usePaginacionLocal } from '../../shared/hooks/usePaginacionLocal';

interface Periodo {
  idPeriodo: string;
  codigo: string;
  estado: string;
}

interface Fuente {
  idFuente: string;
  codigo: string | null;
  descripcion: string;
  tipo: string;
}

interface FilaSituacion {
  idSeccion: string;
  codigoAsignatura: string;
  asignatura: string;
  ciclo: string;
  seccion: string;
  vacantes: number | null;
  horasTeoricas: number;
  horasPracticas: number;
  componentes: number;
  componentesCompletos: boolean;
  demandas: number;
  situacion: 'COMPLETA' | 'INCOMPLETA' | 'NO_SUSTENTADA' | 'SIN_DEMANDA';
}

interface RespuestaSituacion {
  data: FilaSituacion[];
  resumen: { total: number; completas: number; incompletas: number; noSustentadas: number; sinDemanda: number };
}

const ETIQUETA: Record<FilaSituacion['situacion'], string> = {
  COMPLETA: 'Lista para asignación',
  INCOMPLETA: 'Incompleta',
  NO_SUSTENTADA: 'No sustentada',
  SIN_DEMANDA: 'Sin demanda',
};

export function DemandaPage() {
  const { sesion } = useAuth();
  const puedeEditar = tienePermiso(sesion?.permisos, 'demandas:crear');
  const cliente = useQueryClient();
  const [idPeriodo, setIdPeriodo] = useState('');
  const [filtro, setFiltro] = useState('TODAS');
  const [abierto, setAbierto] = useState(false);
  const [seccion, setSeccion] = useState<FilaSituacion | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  const periodos = useQuery({
    queryKey: ['periodos', 'demanda'],
    queryFn: () => api<Pagina<Periodo>>('/api/v1/periodos?pageSize=20'),
  });
  const periodoActivo = periodos.data?.data.find((fila) => fila.estado === 'ACTIVO') ?? periodos.data?.data[0];
  const periodo = idPeriodo || periodoActivo?.idPeriodo || '';

  const situacion = useQuery({
    queryKey: ['demanda-situacion', periodo],
    queryFn: () => api<RespuestaSituacion>(`/api/v1/demandas/situacion?idPeriodo=${periodo}`),
    enabled: Boolean(periodo),
  });
  const fuentes = useQuery({
    queryKey: ['fuentes', 'DEMANDA'],
    queryFn: () => api<Pagina<Fuente>>('/api/v1/fuentes?tipo=DEMANDA&pageSize=50'),
  });

  const crear = useMutation({
    mutationFn: (cuerpo: Record<string, unknown>) =>
      api<{ estado: string }>('/api/v1/demandas', { method: 'POST', body: JSON.stringify(cuerpo) }),
    onSuccess: async (respuesta) => {
      setAbierto(false);
      setAviso(
        respuesta.estado === 'NO_SUSTENTADA'
          ? 'La demanda quedó no sustentada porque no se indicó fuente.'
          : 'La demanda quedó documentada con su fuente.',
      );
      await cliente.invalidateQueries({ queryKey: ['demanda-situacion'] });
    },
    onError: (error) => setAviso(mensajeError(error)),
  });

  const filas = useMemo(() => {
    const data = situacion.data?.data ?? [];
    if (filtro === 'TODAS') {
      return data;
    }
    return data.filter((fila) => fila.situacion === filtro);
  }, [situacion.data, filtro]);
  const filasPag = usePaginacionLocal(filas, 10);

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!seccion) {
      return;
    }
    const datos = new FormData(evento.currentTarget);
    const idFuente = String(datos.get('idFuente') ?? '');
    crear.mutate({
      idSeccion: seccion.idSeccion,
      fechaRegistro: String(datos.get('fechaRegistro') ?? ''),
      cantidadEstimada: Number(datos.get('cantidadEstimada') ?? 0),
      observacion: String(datos.get('observacion') ?? ''),
      ...(idFuente ? { idFuente } : {}),
    });
  }

  const resumen = situacion.data?.resumen;

  return (
    <div>
      <PageHeader
        modulo="Demanda académica"
        titulo="Gestión de Demanda Académica - Medicina Humana"
        descripcion="Una sección lista para asignación tiene componentes con horas y una demanda con fuente. Sin fuente queda no sustentada. Sin componentes queda incompleta."
        accion={null}
      />
      <div className="space-y-4 p-6">
        <div className="flex flex-wrap items-end gap-3">
          <Campo etiqueta="Periodo">
            <select className={inputClase} value={periodo} onChange={(evento) => setIdPeriodo(evento.target.value)}>
              {(periodos.data?.data ?? []).map((fila) => (
                <option key={fila.idPeriodo} value={fila.idPeriodo}>
                  {fila.codigo}
                </option>
              ))}
            </select>
          </Campo>
          <Campo etiqueta="Situación">
            <select
              className={inputClase}
              value={filtro}
              onChange={(evento) => {
                setFiltro(evento.target.value);
                filasPag.reiniciar();
              }}
            >
              <option value="TODAS">Todas</option>
              <option value="COMPLETA">Listas para asignación</option>
              <option value="INCOMPLETA">Incompletas</option>
              <option value="NO_SUSTENTADA">No sustentadas</option>
              <option value="SIN_DEMANDA">Sin demanda</option>
            </select>
          </Campo>
        </div>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            ['Listas para asignación', resumen?.completas],
            ['Incompletas', resumen?.incompletas],
            ['No sustentadas', resumen?.noSustentadas],
            ['Sin demanda', resumen?.sinDemanda],
          ].map(([etiqueta, valor]) => (
            <div key={String(etiqueta)} className="rounded border border-outline-variant bg-white p-3">
              <p className="text-[11px] font-bold uppercase tracking-wider text-outline">{etiqueta}</p>
              <p className="text-[22px] font-bold">{valor ?? '—'}</p>
            </div>
          ))}
        </div>
        <Aviso texto={aviso} />
        <Tabla columnas={['Asignatura', 'Ciclo', 'Sección', 'Horas', 'Componentes', 'Demandas', 'Situación', '']}>
          {filasPag.data.length === 0 ? (
            <FilaVacia columnas={8} texto="No hay secciones para el filtro seleccionado." />
          ) : (
            filasPag.data.map((fila) => (
              <tr key={fila.idSeccion} className="border-b border-outline-variant/60">
                <td className="px-3 py-2">
                  <span className="font-mono text-primary">{fila.codigoAsignatura}</span> {fila.asignatura}
                </td>
                <td className="px-3 py-2">{fila.ciclo}</td>
                <td className="px-3 py-2">{fila.seccion}</td>
                <td className="px-3 py-2">
                  {fila.horasTeoricas} + {fila.horasPracticas}
                </td>
                <td className="px-3 py-2">{fila.componentesCompletos ? 'Completos' : 'Faltan horas'}</td>
                <td className="px-3 py-2">{fila.demandas}</td>
                <td className="px-3 py-2 font-medium">{ETIQUETA[fila.situacion]}</td>
                <td className="px-3 py-2 text-right">
                  {puedeEditar ? (
                    <button
                      type="button"
                      className="text-[12px] font-semibold text-primary"
                      onClick={() => {
                        setSeccion(fila);
                        setAbierto(true);
                        setAviso(null);
                      }}
                    >
                      Registrar
                    </button>
                  ) : null}
                </td>
              </tr>
            ))
          )}
        </Tabla>
        <Paginacion
          page={filasPag.page}
          pageSize={filasPag.pageSize}
          total={filasPag.total}
          totalPages={filasPag.totalPages}
          onPage={filasPag.setPage}
          onPageSize={filasPag.setPageSize}
        />
      </div>
      <Modal titulo="Registrar demanda" abierto={abierto} onCerrar={() => setAbierto(false)}>
        <form className="space-y-3" onSubmit={enviar}>
          <p className="text-[13px]">
            {seccion?.codigoAsignatura} {seccion?.asignatura}, sección {seccion?.seccion}
          </p>
          <Campo etiqueta="Fecha de registro">
            <input className={inputClase} name="fechaRegistro" type="date" required defaultValue="2026-07-15" />
          </Campo>
          <Campo etiqueta="Estudiantes estimados">
            <input className={inputClase} name="cantidadEstimada" type="number" min={0} required defaultValue={seccion?.vacantes ?? 30} />
          </Campo>
          <Campo etiqueta="Fuente de sustento">
            <select className={inputClase} name="idFuente" defaultValue="">
              <option value="">Sin fuente: quedará no sustentada</option>
              {(fuentes.data?.data ?? []).map((fuente) => (
                <option key={fuente.idFuente} value={fuente.idFuente}>
                  {fuente.codigo} — {fuente.descripcion}
                </option>
              ))}
            </select>
          </Campo>
          <Campo etiqueta="Observación">
            <input className={inputClase} name="observacion" maxLength={500} />
          </Campo>
          <Boton tipo="submit" disabled={crear.isPending}>
            Guardar demanda
          </Boton>
        </form>
      </Modal>
    </div>
  );
}
