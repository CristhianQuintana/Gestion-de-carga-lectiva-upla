import { FormEvent, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, Pagina, tienePermiso } from '../../shared/api/client';
import { useAuth } from '../../shared/auth/AuthProvider';
import { DocenteAutocomplete } from '../../shared/components/DocenteAutocomplete';
import { Aviso, Boton, Campo, FilaVacia, Modal, PageHeader, Paginacion, Tabla, inputClase, mensajeError } from '../../shared/components/ui';
import { usePaginacionLocal } from '../../shared/hooks/usePaginacionLocal';

interface Asignatura {
  idAsignatura: string;
  codigo: string;
  nombre: string;
}
interface Requisito {
  idRequisito: string;
  codigoAsignatura: string;
  asignatura: string;
  nombre: string;
  descripcion: string | null;
  esObligatorio: boolean;
}
interface Perfil {
  idPerfil: string;
  docente: string;
  codigoDocente: string;
  requisito: string;
  asignatura: string;
  cumple: boolean;
  observacion: string | null;
  evidenciaRuta: string | null;
  idFuente: string | null;
  vigenteHasta: string | null;
}

export function PerfilesPage() {
  const { sesion } = useAuth();
  const puedeEditar = tienePermiso(sesion?.permisos, 'perfiles:crear');
  const cliente = useQueryClient();
  const [abierto, setAbierto] = useState<'requisito' | 'perfil' | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [idDocentePerfil, setIdDocentePerfil] = useState('');

  const requisitos = useQuery({
    queryKey: ['requisitos'],
    queryFn: () => api<{ data: Requisito[] }>('/api/v1/requisitos-perfil'),
  });
  const perfiles = useQuery({
    queryKey: ['perfiles'],
    queryFn: () => api<{ data: Perfil[] }>('/api/v1/perfiles-docentes'),
  });
  const asignaturas = useQuery({
    queryKey: ['asignaturas', 'perfiles'],
    queryFn: () => api<Pagina<Asignatura>>('/api/v1/asignaturas?pageSize=100'),
    enabled: puedeEditar,
  });
  const crearRequisito = useMutation({
    mutationFn: (cuerpo: Record<string, unknown>) =>
      api('/api/v1/requisitos-perfil', { method: 'POST', body: JSON.stringify(cuerpo) }),
    onSuccess: async () => {
      setAbierto(null);
      await cliente.invalidateQueries({ queryKey: ['requisitos'] });
    },
    onError: (error) => setAviso(mensajeError(error)),
  });
  const crearPerfil = useMutation({
    mutationFn: async (datos: FormData) => {
      const archivo = datos.get('archivo');
      let idFuente: string | undefined;
      if (archivo instanceof File && archivo.size > 0) {
        const form = new FormData();
        form.set('tipo', 'PERFIL');
        form.set('descripcion', `Evidencia de perfil — ${String(datos.get('idRequisito') ?? '')}`);
        form.set('codigo', `PERFIL-${Date.now()}`);
        form.set('archivo', archivo);
        const fuente = await api<{ idFuente: string }>('/api/v1/fuentes/archivo', {
          method: 'POST',
          body: form,
        });
        idFuente = fuente.idFuente;
      }
      const vigenteHasta = String(datos.get('vigenteHasta') ?? '');
      return api('/api/v1/perfiles-docentes', {
        method: 'POST',
        body: JSON.stringify({
          idDocente: idDocentePerfil,
          idRequisito: String(datos.get('idRequisito') ?? ''),
          cumple: datos.get('cumple') === 'si',
          observacion: String(datos.get('observacion') ?? ''),
          ...(idFuente ? { idFuente, evidenciaRuta: `fuente:${idFuente}` } : {}),
          ...(vigenteHasta ? { vigenteHasta } : {}),
        }),
      });
    },
    onSuccess: async () => {
      setAbierto(null);
      await cliente.invalidateQueries({ queryKey: ['perfiles'] });
    },
    onError: (error) => setAviso(mensajeError(error)),
  });

  function enviarRequisito(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const datos = new FormData(evento.currentTarget);
    crearRequisito.mutate({
      idAsignatura: String(datos.get('idAsignatura') ?? ''),
      nombre: String(datos.get('nombre') ?? ''),
      descripcion: String(datos.get('descripcion') ?? ''),
      esObligatorio: datos.get('esObligatorio') === 'si',
    });
  }

  function enviarPerfil(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    crearPerfil.mutate(new FormData(evento.currentTarget));
  }

  const requisitosPag = usePaginacionLocal(requisitos.data?.data ?? [], 10);
  const perfilesPag = usePaginacionLocal(perfiles.data?.data ?? [], 10);

  return (
    <div>
      <PageHeader
        modulo="Perfiles docentes"
        titulo="Requisitos y verificación de perfiles"
        descripcion="Un requisito solo se exige cuando está documentado en la asignatura. El cumplimiento se registra con la revisión del expediente."
        accion={
          puedeEditar ? (
            <div className="flex gap-2">
              <Boton variante="secundario" onClick={() => setAbierto('requisito')}>Nuevo requisito</Boton>
              <Boton onClick={() => setAbierto('perfil')}>Registrar verificación</Boton>
            </div>
          ) : null
        }
      />
      <div className="space-y-4 p-6">
        <Aviso texto={aviso} />
        <h2 className="text-[14px] font-bold">Requisitos por asignatura</h2>
        <Tabla columnas={['Asignatura', 'Requisito', 'Obligatorio', 'Detalle']}>
          {requisitosPag.data.length === 0 ? (
            <FilaVacia columnas={4} texto="No hay requisitos registrados." />
          ) : (
            requisitosPag.data.map((fila) => (
              <tr key={fila.idRequisito} className="border-b border-outline-variant/60">
                <td className="px-3 py-2"><span className="font-mono text-primary">{fila.codigoAsignatura}</span> {fila.asignatura}</td>
                <td className="px-3 py-2">{fila.nombre}</td>
                <td className="px-3 py-2">{fila.esObligatorio ? 'Sí' : 'Deseable'}</td>
                <td className="px-3 py-2">{fila.descripcion}</td>
              </tr>
            ))
          )}
        </Tabla>
        <Paginacion
          page={requisitosPag.page}
          pageSize={requisitosPag.pageSize}
          total={requisitosPag.total}
          totalPages={requisitosPag.totalPages}
          onPage={requisitosPag.setPage}
          onPageSize={requisitosPag.setPageSize}
        />
        <h2 className="text-[14px] font-bold">Verificaciones</h2>
        <Tabla columnas={['Docente', 'Asignatura', 'Requisito', 'Resultado', 'Evidencia', 'Vigente hasta', 'Observación']}>
          {perfilesPag.data.length === 0 ? (
            <FilaVacia columnas={7} texto="No hay verificaciones registradas." />
          ) : (
            perfilesPag.data.map((fila) => (
              <tr key={fila.idPerfil} className="border-b border-outline-variant/60">
                <td className="px-3 py-2">{fila.docente} <span className="font-mono text-primary">{fila.codigoDocente}</span></td>
                <td className="px-3 py-2">{fila.asignatura}</td>
                <td className="px-3 py-2">{fila.requisito}</td>
                <td className="px-3 py-2">{fila.cumple ? 'Cumple' : 'No cumple'}</td>
                <td className="px-3 py-2">
                  {fila.idFuente ? (
                    <a
                      className="text-[12px] font-semibold text-primary"
                      href={`/api/v1/fuentes/${fila.idFuente}/archivo`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Ver archivo
                    </a>
                  ) : (
                    '—'
                  )}
                </td>
                <td className="px-3 py-2">{fila.vigenteHasta ?? '—'}</td>
                <td className="px-3 py-2">{fila.observacion}</td>
              </tr>
            ))
          )}
        </Tabla>
        <Paginacion
          page={perfilesPag.page}
          pageSize={perfilesPag.pageSize}
          total={perfilesPag.total}
          totalPages={perfilesPag.totalPages}
          onPage={perfilesPag.setPage}
          onPageSize={perfilesPag.setPageSize}
        />
      </div>
      <Modal titulo="Requisito de perfil" abierto={abierto === 'requisito'} onCerrar={() => setAbierto(null)}>
        <form className="space-y-3" onSubmit={enviarRequisito}>
          <Campo etiqueta="Asignatura">
            <select className={inputClase} name="idAsignatura" required>
              {(asignaturas.data?.data ?? []).map((fila) => (
                <option key={fila.idAsignatura} value={fila.idAsignatura}>{fila.codigo} — {fila.nombre}</option>
              ))}
            </select>
          </Campo>
          <Campo etiqueta="Nombre">
            <input className={inputClase} name="nombre" required maxLength={120} />
          </Campo>
          <Campo etiqueta="Descripción">
            <input className={inputClase} name="descripcion" maxLength={500} />
          </Campo>
          <Campo etiqueta="¿Es obligatorio?">
            <select className={inputClase} name="esObligatorio" defaultValue="si">
              <option value="si">Sí</option>
              <option value="no">No, es deseable</option>
            </select>
          </Campo>
          <Boton tipo="submit">Guardar requisito</Boton>
        </form>
      </Modal>
      <Modal titulo="Verificación de perfil" abierto={abierto === 'perfil'} onCerrar={() => setAbierto(null)}>
        <form className="space-y-3" onSubmit={enviarPerfil}>
          <DocenteAutocomplete
            valor={idDocentePerfil}
            onChange={(id) => setIdDocentePerfil(id)}
            requerido
          />
          <Campo etiqueta="Requisito">
            <select className={inputClase} name="idRequisito" required>
              {(requisitos.data?.data ?? []).map((fila) => (
                <option key={fila.idRequisito} value={fila.idRequisito}>{fila.asignatura} — {fila.nombre}</option>
              ))}
            </select>
          </Campo>
          <Campo etiqueta="Resultado">
            <select className={inputClase} name="cumple" defaultValue="si">
              <option value="si">Cumple</option>
              <option value="no">No cumple</option>
            </select>
          </Campo>
          <Campo etiqueta="Vigente hasta">
            <input className={inputClase} name="vigenteHasta" type="date" />
          </Campo>
          <Campo etiqueta="Observación">
            <input className={inputClase} name="observacion" maxLength={500} />
          </Campo>
          <Campo etiqueta="Archivo de evidencia (PDF, imagen o documento)">
            <input className={inputClase} name="archivo" type="file" accept=".pdf,.png,.jpg,.jpeg,.webp,.txt,.doc,.docx" />
          </Campo>
          <Boton tipo="submit" disabled={crearPerfil.isPending}>Guardar verificación</Boton>
        </form>
      </Modal>
    </div>
  );
}
