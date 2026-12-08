import { FormEvent, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, Pagina, tienePermiso } from '../../shared/api/client';
import { useAuth } from '../../shared/auth/AuthProvider';
import {
  Aviso,
  Boton,
  Buscador,
  Campo,
  FilaVacia,
  Modal,
  PageHeader,
  Paginacion,
  Tabla,
  inputClase,
  mensajeError,
} from '../../shared/components/ui';

interface Periodo {
  idPeriodo: string;
  codigo: string;
  nombre: string;
  fechaInicio: string;
  fechaFin: string;
  estado: string;
  secciones: number;
}

const ESTADOS = ['PLANIFICACION', 'ACTIVO', 'CERRADO', 'INACTIVO'];

export function PeriodosPage() {
  const { sesion } = useAuth();
  const puedeEditar = tienePermiso(sesion?.permisos, 'periodos:crear');
  const cliente = useQueryClient();
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [abierto, setAbierto] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const consulta = useQuery({
    queryKey: ['periodos', q, page, pageSize],
    queryFn: () =>
      api<Pagina<Periodo>>(
        `/api/v1/periodos?page=${page}&pageSize=${pageSize}&q=${encodeURIComponent(q)}`,
      ),
  });
  const crear = useMutation({
    mutationFn: (cuerpo: Record<string, string>) =>
      api('/api/v1/periodos', { method: 'POST', body: JSON.stringify(cuerpo) }),
    onSuccess: async () => {
      setAbierto(false);
      setAviso(null);
      await cliente.invalidateQueries({ queryKey: ['periodos'] });
    },
    onError: (error) => setAviso(mensajeError(error)),
  });
  const estado = useMutation({
    mutationFn: (input: { id: string; estado: string }) =>
      api(`/api/v1/periodos/${input.id}`, { method: 'PATCH', body: JSON.stringify({ estado: input.estado }) }),
    onSuccess: async () => {
      await cliente.invalidateQueries({ queryKey: ['periodos'] });
    },
  });

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const datos = new FormData(evento.currentTarget);
    crear.mutate({
      codigo: String(datos.get('codigo') ?? ''),
      nombre: String(datos.get('nombre') ?? ''),
      fechaInicio: String(datos.get('fechaInicio') ?? ''),
      fechaFin: String(datos.get('fechaFin') ?? ''),
      estado: String(datos.get('estado') ?? 'PLANIFICACION'),
    });
  }

  return (
    <div>
      <PageHeader
        modulo="Periodos académicos"
        titulo="Gestión de Periodos Académicos"
        descripcion="Administración de calendarios de carga lectiva. Un periodo inactivo conserva su historial y no se elimina."
        accion={
          puedeEditar ? (
            <Boton onClick={() => setAbierto(true)}>
              <span className="material-symbols-outlined text-[18px]">add_circle</span>
              Registrar periodo
            </Boton>
          ) : null
        }
      />
      <div className="space-y-4 p-6">
        <Buscador
          valor={q}
          onChange={(valor) => {
            setQ(valor);
            setPage(1);
          }}
          placeholder="Buscar por código o nombre"
        />
        <Tabla columnas={['Código', 'Nombre', 'Inicio', 'Fin', 'Estado', 'Secciones', '']}>
          {(consulta.data?.data ?? []).map((fila) => (
            <tr key={fila.idPeriodo} className="border-b border-outline-variant/60">
              <td className="px-3 py-2 font-mono font-medium text-primary">{fila.codigo}</td>
              <td className="px-3 py-2">{fila.nombre}</td>
              <td className="px-3 py-2">{fila.fechaInicio}</td>
              <td className="px-3 py-2">{fila.fechaFin}</td>
              <td className="px-3 py-2">{fila.estado}</td>
              <td className="px-3 py-2">{fila.secciones}</td>
              <td className="px-3 py-2 text-right">
                {puedeEditar && fila.estado !== 'INACTIVO' ? (
                  <button type="button" className="text-[12px] font-semibold text-primary" onClick={() => estado.mutate({ id: fila.idPeriodo, estado: 'INACTIVO' })}>
                    Desactivar
                  </button>
                ) : null}
              </td>
            </tr>
          ))}
          {!consulta.data?.data.length ? <FilaVacia columnas={7} texto="No hay periodos para el filtro indicado." /> : null}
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
      </div>
      <Modal titulo="Registrar periodo académico" abierto={abierto} onCerrar={() => setAbierto(false)}>
        <form className="space-y-3" onSubmit={enviar}>
          <Aviso texto={aviso} />
          <Campo etiqueta="Código"><input name="codigo" required className={inputClase} placeholder="2026-II" /></Campo>
          <Campo etiqueta="Nombre"><input name="nombre" required className={inputClase} /></Campo>
          <div className="grid grid-cols-2 gap-3">
            <Campo etiqueta="Fecha de inicio"><input name="fechaInicio" type="date" required className={inputClase} /></Campo>
            <Campo etiqueta="Fecha de fin"><input name="fechaFin" type="date" required className={inputClase} /></Campo>
          </div>
          <Campo etiqueta="Estado">
            <select name="estado" className={inputClase}>{ESTADOS.map((item) => <option key={item}>{item}</option>)}</select>
          </Campo>
          <Boton tipo="submit" disabled={crear.isPending}>Guardar periodo</Boton>
        </form>
      </Modal>
    </div>
  );
}
