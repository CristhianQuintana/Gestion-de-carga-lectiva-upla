import { FormEvent, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, Pagina, tienePermiso } from '../../shared/api/client';
import { useAuth } from '../../shared/auth/AuthProvider';
import {
  Aviso,
  Boton,
  Buscador,
  Campo,
  EstadoPill,
  FilaVacia,
  Modal,
  PageHeader,
  Paginacion,
  Tabla,
  inputClase,
  mensajeError,
} from '../../shared/components/ui';

interface Usuario {
  idUsuario: string;
  nombres: string;
  apellidos: string;
  correo: string;
  estado: boolean;
  roles: string[];
}

const ROLES = ['ADMINISTRADOR', 'OPERADOR', 'REVISOR', 'APROBADOR', 'DOCENTE', 'AUDITOR'];

export function UsuariosPage() {
  const { sesion } = useAuth();
  const puedeCrear = tienePermiso(sesion?.permisos, 'usuarios:crear');
  const puedeEditar = tienePermiso(sesion?.permisos, 'usuarios:editar');
  const puedeEstado = tienePermiso(sesion?.permisos, 'usuarios:cambiar-estado');
  const cliente = useQueryClient();
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [modo, setModo] = useState<'crear' | 'editar' | 'clave' | null>(null);
  const [seleccionado, setSeleccionado] = useState<Usuario | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const consulta = useQuery({
    queryKey: ['usuarios', q, page, pageSize],
    queryFn: () =>
      api<Pagina<Usuario>>(
        `/api/v1/usuarios?page=${page}&pageSize=${pageSize}&q=${encodeURIComponent(q)}`,
      ),
  });
  const crear = useMutation({
    mutationFn: (cuerpo: Record<string, unknown>) =>
      api('/api/v1/usuarios', { method: 'POST', body: JSON.stringify(cuerpo) }),
    onSuccess: async () => {
      setModo(null);
      await cliente.invalidateQueries({ queryKey: ['usuarios'] });
    },
    onError: (error) => setAviso(mensajeError(error)),
  });
  const editar = useMutation({
    mutationFn: (input: { id: string; cuerpo: Record<string, unknown> }) =>
      api(`/api/v1/usuarios/${input.id}`, { method: 'PATCH', body: JSON.stringify(input.cuerpo) }),
    onSuccess: async () => {
      setModo(null);
      setSeleccionado(null);
      await cliente.invalidateQueries({ queryKey: ['usuarios'] });
    },
    onError: (error) => setAviso(mensajeError(error)),
  });
  const clave = useMutation({
    mutationFn: (input: { id: string; contrasena: string }) =>
      api(`/api/v1/usuarios/${input.id}/contrasena`, {
        method: 'PATCH',
        body: JSON.stringify({ contrasena: input.contrasena }),
      }),
    onSuccess: async () => {
      setModo(null);
      setSeleccionado(null);
      setAviso('Contraseña actualizada. Las sesiones abiertas de esa cuenta fueron revocadas.');
      await cliente.invalidateQueries({ queryKey: ['usuarios'] });
    },
    onError: (error) => setAviso(mensajeError(error)),
  });
  const estado = useMutation({
    mutationFn: (input: { id: string; estado: boolean }) =>
      api(`/api/v1/usuarios/${input.id}/estado`, {
        method: 'PATCH',
        body: JSON.stringify({ estado: input.estado }),
      }),
    onSuccess: async () => {
      await cliente.invalidateQueries({ queryKey: ['usuarios'] });
    },
    onError: (error) => setAviso(mensajeError(error)),
  });

  function enviarCrear(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const datos = new FormData(evento.currentTarget);
    crear.mutate({
      nombres: String(datos.get('nombres') ?? ''),
      apellidos: String(datos.get('apellidos') ?? ''),
      correo: String(datos.get('correo') ?? ''),
      contrasena: String(datos.get('contrasena') ?? ''),
      roles: datos.getAll('roles').map(String),
    });
  }

  function enviarEditar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!seleccionado) return;
    const datos = new FormData(evento.currentTarget);
    editar.mutate({
      id: seleccionado.idUsuario,
      cuerpo: {
        nombres: String(datos.get('nombres') ?? ''),
        apellidos: String(datos.get('apellidos') ?? ''),
        correo: String(datos.get('correo') ?? ''),
        roles: datos.getAll('roles').map(String),
      },
    });
  }

  function enviarClave(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!seleccionado) return;
    const datos = new FormData(evento.currentTarget);
    clave.mutate({
      id: seleccionado.idUsuario,
      contrasena: String(datos.get('contrasena') ?? ''),
    });
  }

  return (
    <div>
      <PageHeader
        modulo="Usuarios y roles"
        titulo="Administración de cuentas"
        descripcion="Puede crear, editar y desactivar cuentas sin borrar el historial. Desactivar revoca las sesiones abiertas."
        accion={
          puedeCrear ? (
            <Boton
              onClick={() => {
                setAviso(null);
                setSeleccionado(null);
                setModo('crear');
              }}
            >
              Registrar usuario
            </Boton>
          ) : null
        }
      />
      <div className="space-y-4 p-6">
        <Aviso texto={aviso} />
        <Buscador
          valor={q}
          onChange={(valor) => {
            setQ(valor);
            setPage(1);
          }}
          placeholder="Buscar por nombre o correo"
        />
        <Tabla columnas={['Usuario', 'Correo', 'Roles', 'Estado', '']}>
          {(consulta.data?.data ?? []).map((fila) => (
            <tr key={fila.idUsuario} className="border-b border-outline-variant/60">
              <td className="px-3 py-2">
                {fila.apellidos}, {fila.nombres}
              </td>
              <td className="px-3 py-2">{fila.correo}</td>
              <td className="px-3 py-2">{fila.roles.join(', ')}</td>
              <td className="px-3 py-2">
                <EstadoPill activo={fila.estado} />
              </td>
              <td className="px-3 py-2 text-right space-x-2">
                {puedeEditar ? (
                  <>
                    <button
                      type="button"
                      className="text-[12px] font-semibold text-primary"
                      onClick={() => {
                        setAviso(null);
                        setSeleccionado(fila);
                        setModo('editar');
                      }}
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      className="text-[12px] font-semibold text-primary"
                      onClick={() => {
                        setAviso(null);
                        setSeleccionado(fila);
                        setModo('clave');
                      }}
                    >
                      Contraseña
                    </button>
                  </>
                ) : null}
                {puedeEstado ? (
                  <button
                    type="button"
                    className="text-[12px] font-semibold text-primary"
                    onClick={() => estado.mutate({ id: fila.idUsuario, estado: !fila.estado })}
                  >
                    {fila.estado ? 'Desactivar' : 'Activar'}
                  </button>
                ) : null}
              </td>
            </tr>
          ))}
          {!consulta.data?.data.length ? <FilaVacia columnas={5} texto="No hay usuarios." /> : null}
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

      <Modal titulo="Registrar usuario" abierto={modo === 'crear'} onCerrar={() => setModo(null)}>
        <form className="space-y-3" onSubmit={enviarCrear}>
          <div className="grid grid-cols-2 gap-3">
            <Campo etiqueta="Nombres">
              <input name="nombres" required className={inputClase} />
            </Campo>
            <Campo etiqueta="Apellidos">
              <input name="apellidos" required className={inputClase} />
            </Campo>
          </div>
          <Campo etiqueta="Correo">
            <input name="correo" type="email" required className={inputClase} />
          </Campo>
          <Campo etiqueta="Contraseña temporal">
            <input name="contrasena" type="password" required minLength={10} className={inputClase} />
          </Campo>
          <fieldset className="space-y-1 text-[12px]">
            <legend className="font-medium">Roles</legend>
            {ROLES.map((rol) => (
              <label key={rol} className="flex items-center gap-2">
                <input type="checkbox" name="roles" value={rol} />
                {rol}
              </label>
            ))}
          </fieldset>
          <Boton tipo="submit" disabled={crear.isPending}>
            Guardar usuario
          </Boton>
        </form>
      </Modal>

      <Modal
        titulo="Editar usuario"
        abierto={modo === 'editar' && Boolean(seleccionado)}
        onCerrar={() => setModo(null)}
      >
        {seleccionado ? (
          <form className="space-y-3" onSubmit={enviarEditar} key={seleccionado.idUsuario}>
            <div className="grid grid-cols-2 gap-3">
              <Campo etiqueta="Nombres">
                <input name="nombres" required className={inputClase} defaultValue={seleccionado.nombres} />
              </Campo>
              <Campo etiqueta="Apellidos">
                <input name="apellidos" required className={inputClase} defaultValue={seleccionado.apellidos} />
              </Campo>
            </div>
            <Campo etiqueta="Correo">
              <input name="correo" type="email" required className={inputClase} defaultValue={seleccionado.correo} />
            </Campo>
            <fieldset className="space-y-1 text-[12px]">
              <legend className="font-medium">Roles</legend>
              {ROLES.map((rol) => (
                <label key={rol} className="flex items-center gap-2">
                  <input type="checkbox" name="roles" value={rol} defaultChecked={seleccionado.roles.includes(rol)} />
                  {rol}
                </label>
              ))}
            </fieldset>
            <Boton tipo="submit" disabled={editar.isPending}>
              Guardar cambios
            </Boton>
          </form>
        ) : null}
      </Modal>

      <Modal
        titulo="Cambiar contraseña"
        abierto={modo === 'clave' && Boolean(seleccionado)}
        onCerrar={() => setModo(null)}
      >
        {seleccionado ? (
          <form className="space-y-3" onSubmit={enviarClave}>
            <p className="text-[13px] text-on-surface-variant">
              {seleccionado.apellidos}, {seleccionado.nombres} — {seleccionado.correo}
            </p>
            <Campo etiqueta="Nueva contraseña">
              <input name="contrasena" type="password" required minLength={10} className={inputClase} />
            </Campo>
            <Boton tipo="submit" disabled={clave.isPending}>
              Actualizar contraseña
            </Boton>
          </form>
        ) : null}
      </Modal>
    </div>
  );
}
