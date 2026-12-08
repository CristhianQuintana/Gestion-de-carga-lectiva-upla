import { FormEvent, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, Pagina, tienePermiso } from '../../shared/api/client';
import { useAuth } from '../../shared/auth/AuthProvider';
import { Aviso, Boton, Campo, FilaVacia, Modal, PageHeader, Paginacion, Tabla, inputClase, mensajeError } from '../../shared/components/ui';
import { usePaginacionLocal } from '../../shared/hooks/usePaginacionLocal';

interface Periodo {
  idPeriodo: string;
  codigo: string;
}
interface Dedicacion {
  idTipoDedicacion: string;
  nombre: string;
}
interface Regla {
  idRegla: string;
  periodo: string;
  dedicacion: string;
  horasMinimas: number | null;
  horasMaximas: number | null;
  fuenteNormativa: string | null;
  fechaInicioVigencia: string;
  fechaFinVigencia: string | null;
  estado: string;
  aplicaComoNorma: boolean;
}

export function ReglasPage() {
  const { sesion } = useAuth();
  const puedeEditar = tienePermiso(sesion?.permisos, 'reglas:crear');
  const cliente = useQueryClient();
  const [abierto, setAbierto] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);

  const reglas = useQuery({
    queryKey: ['reglas'],
    queryFn: () => api<{ data: Regla[] }>('/api/v1/reglas-carga'),
  });
  const periodos = useQuery({
    queryKey: ['periodos', 'reglas'],
    queryFn: () => api<Pagina<Periodo>>('/api/v1/periodos?pageSize=20'),
    enabled: puedeEditar,
  });
  const dedicaciones = useQuery({
    queryKey: ['dedicaciones'],
    queryFn: () => api<Dedicacion[]>('/api/v1/tipos-dedicacion'),
    enabled: puedeEditar,
  });

  const crear = useMutation({
    mutationFn: (cuerpo: Record<string, unknown>) =>
      api<Regla>('/api/v1/reglas-carga', { method: 'POST', body: JSON.stringify(cuerpo) }),
    onSuccess: async (regla) => {
      setAbierto(false);
      setAviso(
        regla.aplicaComoNorma
          ? 'La regla quedó vigente y puede usarse como rango.'
          : 'La regla quedó pendiente. No autoriza ni bloquea horas.',
      );
      await cliente.invalidateQueries({ queryKey: ['reglas'] });
    },
    onError: (error) => setAviso(mensajeError(error)),
  });

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const datos = new FormData(evento.currentTarget);
    const estado = String(datos.get('estado') ?? 'PENDIENTE');
    const minimas = String(datos.get('horasMinimas') ?? '');
    const maximas = String(datos.get('horasMaximas') ?? '');
    crear.mutate({
      idPeriodo: String(datos.get('idPeriodo') ?? ''),
      idTipoDedicacion: String(datos.get('idTipoDedicacion') ?? ''),
      fechaInicioVigencia: String(datos.get('fechaInicioVigencia') ?? ''),
      fechaFinVigencia: String(datos.get('fechaFinVigencia') ?? '') || undefined,
      fuenteNormativa: String(datos.get('fuenteNormativa') ?? ''),
      estado,
      ...(minimas ? { horasMinimas: Number(minimas) } : {}),
      ...(maximas ? { horasMaximas: Number(maximas) } : {}),
    });
  }

  const listaDedicacion = Array.isArray(dedicaciones.data) ? dedicaciones.data : [];
  const reglasPag = usePaginacionLocal(reglas.data?.data ?? [], 10);

  return (
    <div>
      <PageHeader
        modulo="Rangos de carga"
        titulo="Reglas de horas por dedicación"
        descripcion="Solo una regla vigente, con fuente normativa y rango de horas, cuenta como norma. Una regla pendiente se conserva y no aprueba ni bloquea la carga."
        accion={puedeEditar ? <Boton onClick={() => setAbierto(true)}>Registrar regla</Boton> : null}
      />
      <div className="space-y-4 p-6">
        <Aviso texto={aviso} />
        <Tabla columnas={['Periodo', 'Dedicación', 'Mínimo', 'Máximo', 'Vigencia', 'Estado', '¿Aplica como norma?', 'Fuente']}>
          {reglasPag.data.length === 0 ? (
            <FilaVacia columnas={8} texto="No hay reglas registradas." />
          ) : (
            reglasPag.data.map((fila) => (
              <tr key={fila.idRegla} className="border-b border-outline-variant/60">
                <td className="px-3 py-2 font-mono text-primary">{fila.periodo}</td>
                <td className="px-3 py-2">{fila.dedicacion}</td>
                <td className="px-3 py-2">{fila.horasMinimas ?? '—'}</td>
                <td className="px-3 py-2">{fila.horasMaximas ?? '—'}</td>
                <td className="px-3 py-2">{fila.fechaInicioVigencia} — {fila.fechaFinVigencia ?? 'abierta'}</td>
                <td className="px-3 py-2">{fila.estado}</td>
                <td className="px-3 py-2">{fila.aplicaComoNorma ? 'Sí' : 'No'}</td>
                <td className="px-3 py-2">{fila.fuenteNormativa ?? 'Sin fuente'}</td>
              </tr>
            ))
          )}
        </Tabla>
        <Paginacion
          page={reglasPag.page}
          pageSize={reglasPag.pageSize}
          total={reglasPag.total}
          totalPages={reglasPag.totalPages}
          onPage={reglasPag.setPage}
          onPageSize={reglasPag.setPageSize}
        />
      </div>
      <Modal titulo="Registrar regla" abierto={abierto} onCerrar={() => setAbierto(false)}>
        <form className="space-y-3" onSubmit={enviar}>
          <Campo etiqueta="Periodo">
            <select className={inputClase} name="idPeriodo" required>
              {(periodos.data?.data ?? []).map((fila) => (
                <option key={fila.idPeriodo} value={fila.idPeriodo}>{fila.codigo}</option>
              ))}
            </select>
          </Campo>
          <Campo etiqueta="Dedicación">
            <select className={inputClase} name="idTipoDedicacion" required>
              {listaDedicacion.map((fila) => (
                <option key={fila.idTipoDedicacion} value={fila.idTipoDedicacion}>{fila.nombre}</option>
              ))}
            </select>
          </Campo>
          <Campo etiqueta="Estado">
            <select className={inputClase} name="estado" defaultValue="PENDIENTE">
              <option value="PENDIENTE">Pendiente, no aplica como norma</option>
              <option value="VIGENTE">Vigente, exige fuente y rango</option>
            </select>
          </Campo>
          <Campo etiqueta="Horas mínimas">
            <input className={inputClase} name="horasMinimas" type="number" min={0} step="0.5" />
          </Campo>
          <Campo etiqueta="Horas máximas">
            <input className={inputClase} name="horasMaximas" type="number" min={0} step="0.5" />
          </Campo>
          <Campo etiqueta="Vigencia desde">
            <input className={inputClase} name="fechaInicioVigencia" type="date" required defaultValue="2026-08-03" />
          </Campo>
          <Campo etiqueta="Vigencia hasta">
            <input className={inputClase} name="fechaFinVigencia" type="date" defaultValue="2026-12-18" />
          </Campo>
          <Campo etiqueta="Fuente normativa">
            <input className={inputClase} name="fuenteNormativa" maxLength={500} placeholder="Resolución o reglamento que fija el rango" />
          </Campo>
          <Boton tipo="submit" disabled={crear.isPending}>Guardar regla</Boton>
        </form>
      </Modal>
    </div>
  );
}
