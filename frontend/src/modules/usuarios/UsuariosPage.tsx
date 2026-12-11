import { FormEvent, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, generarContrasenaTemporal, Pagina, tienePermiso } from '../../shared/api/client';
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
  docente: { idDocente: string; codigoDocente: string } | null;
}

interface DocenteSinCuenta {
  idDocente: string;
  codigoDocente: string;
  nombres: string;
  apellidos: string;
  correoInstitucional: string | null;
}

export interface Credencial {
  nombre: string;
  correo: string;
  contrasena: string;
}

const ROLES: { nombre: string; descripcion: string }[] = [
  { nombre: 'ADMINISTRADOR', descripcion: 'Gestiona cuentas, roles y parámetros.' },
  { nombre: 'OPERADOR', descripcion: 'Catálogos, asignaciones y envío de propuestas.' },
  { nombre: 'REVISOR', descripcion: 'Dictamina la propuesta enviada.' },
  { nombre: 'APROBADOR', descripcion: 'Aprueba o rechaza la propuesta revisada.' },
  { nombre: 'DOCENTE', descripcion: 'Ve su horario, disponibilidad y asignaciones.' },
  { nombre: 'AUDITOR', descripcion: 'Consulta trazabilidad sin modificar datos.' },
];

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
        `/usuarios?page=${page}&pageSize=${pageSize}&q=${encodeURIComponent(q)}`,
      ),
  });
  const [credencial, setCredencial] = useState<Credencial | null>(null);
  const crear = useMutation({
    mutationFn: (cuerpo: Record<string, unknown>) =>
      api('/usuarios', { method: 'POST', body: JSON.stringify(cuerpo) }),
    onSuccess: async (_respuesta, cuerpo) => {
      setModo(null);
      setCredencial({
        nombre: `${String(cuerpo.nombres)} ${String(cuerpo.apellidos)}`,
        correo: String(cuerpo.correo),
        contrasena: String(cuerpo.contrasena),
      });
      await cliente.invalidateQueries({ queryKey: ['usuarios'] });
      await cliente.invalidateQueries({ queryKey: ['docentes'] });
      await cliente.invalidateQueries({ queryKey: ['docentes-sin-cuenta'] });
    },
    onError: (error) => setAviso(mensajeError(error)),
  });
  const editar = useMutation({
    mutationFn: (input: { id: string; cuerpo: Record<string, unknown> }) =>
      api(`/usuarios/${input.id}`, { method: 'PATCH', body: JSON.stringify(input.cuerpo) }),
    onSuccess: async () => {
      setModo(null);
      setSeleccionado(null);
      await cliente.invalidateQueries({ queryKey: ['usuarios'] });
    },
    onError: (error) => setAviso(mensajeError(error)),
  });
  const clave = useMutation({
    mutationFn: (input: { id: string; contrasena: string }) =>
      api(`/usuarios/${input.id}/contrasena`, {
        method: 'PATCH',
        body: JSON.stringify({ contrasena: input.contrasena }),
      }),
    onSuccess: async (_respuesta, input) => {
      setModo(null);
      if (seleccionado) {
        setCredencial({
          nombre: `${seleccionado.nombres} ${seleccionado.apellidos}`,
          correo: seleccionado.correo,
          contrasena: input.contrasena,
        });
      }
      setSeleccionado(null);
      setAviso('Contraseña actualizada. Las sesiones abiertas de esa cuenta fueron revocadas.');
      await cliente.invalidateQueries({ queryKey: ['usuarios'] });
    },
    onError: (error) => setAviso(mensajeError(error)),
  });
  const estado = useMutation({
    mutationFn: (input: { id: string; estado: boolean }) =>
      api(`/usuarios/${input.id}/estado`, {
        method: 'PATCH',
        body: JSON.stringify({ estado: input.estado }),
      }),
    onSuccess: async () => {
      await cliente.invalidateQueries({ queryKey: ['usuarios'] });
    },
    onError: (error) => setAviso(mensajeError(error)),
  });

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
        ...(datos.get('idDocente') ? { idDocente: String(datos.get('idDocente')) } : {}),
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
        descripcion="El administrador crea la cuenta de cada persona con su rol y una contraseña temporal. Las cuentas DOCENTE se vinculan a su ficha del padrón. Desactivar revoca las sesiones abiertas."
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
        <Tabla columnas={['Usuario', 'Correo', 'Roles', 'Ficha docente', 'Estado', '']}>
          {(consulta.data?.data ?? []).map((fila) => (
            <tr key={fila.idUsuario} className="border-b border-outline-variant/60">
              <td className="px-3 py-2">
                {fila.apellidos}, {fila.nombres}
              </td>
              <td className="px-3 py-2">{fila.correo}</td>
              <td className="px-3 py-2">{fila.roles.join(', ')}</td>
              <td className="px-3 py-2 font-mono text-[12px]">
                {fila.docente?.codigoDocente ?? (fila.roles.includes('DOCENTE') ? 'Sin vincular' : '—')}
              </td>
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
          {!consulta.data?.data.length ? <FilaVacia columnas={6} texto="No hay usuarios." /> : null}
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
        {modo === 'crear' ? (
          <FormularioCrear
            enviando={crear.isPending}
            error={aviso}
            onEnviar={(cuerpo) => {
              setAviso(null);
              crear.mutate(cuerpo);
            }}
          />
        ) : null}
      </Modal>

      <Modal
        titulo="Cuenta creada"
        abierto={Boolean(credencial)}
        onCerrar={() => setCredencial(null)}
      >
        {credencial ? <EntregaCredencial credencial={credencial} /> : null}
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
                <label key={rol.nombre} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    name="roles"
                    value={rol.nombre}
                    defaultChecked={seleccionado.roles.includes(rol.nombre)}
                  />
                  <span className="font-semibold">{rol.nombre}</span>
                  <span className="text-on-surface-variant">{rol.descripcion}</span>
                </label>
              ))}
            </fieldset>
            {seleccionado.docente ? (
              <p className="text-[12px] text-on-surface-variant">
                Vinculado a la ficha docente {seleccionado.docente.codigoDocente}.
              </p>
            ) : (
              <SelectorDocente nombre="idDocente" opcional />
            )}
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
            <CampoContrasena etiqueta="Nueva contraseña temporal" />
            <Boton tipo="submit" disabled={clave.isPending}>
              Actualizar contraseña
            </Boton>
          </form>
        ) : null}
      </Modal>
    </div>
  );
}

function FormularioCrear({
  enviando,
  error,
  onEnviar,
}: {
  enviando: boolean;
  error: string | null;
  onEnviar: (cuerpo: Record<string, unknown>) => void;
}) {
  const [roles, setRoles] = useState<string[]>([]);
  const [nombres, setNombres] = useState('');
  const [apellidos, setApellidos] = useState('');
  const [correo, setCorreo] = useState('');
  const [idDocente, setIdDocente] = useState('');
  const esDocente = roles.includes('DOCENTE');

  function alternarRol(rol: string, marcado: boolean) {
    setRoles((actuales) => (marcado ? [...actuales, rol] : actuales.filter((item) => item !== rol)));
  }

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const datos = new FormData(evento.currentTarget);
    onEnviar({
      nombres,
      apellidos,
      correo,
      contrasena: String(datos.get('contrasena') ?? ''),
      roles,
      ...(esDocente && idDocente ? { idDocente } : {}),
    });
  }

  return (
    <form className="space-y-3" onSubmit={enviar}>
      <Aviso texto={error} />
      <fieldset className="space-y-1 text-[12px]">
        <legend className="font-medium">Rol de la persona</legend>
        {ROLES.map((rol) => (
          <label key={rol.nombre} className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={roles.includes(rol.nombre)}
              onChange={(evento) => alternarRol(rol.nombre, evento.target.checked)}
            />
            <span className="font-semibold">{rol.nombre}</span>
            <span className="text-on-surface-variant">{rol.descripcion}</span>
          </label>
        ))}
      </fieldset>
      {esDocente ? (
        <SelectorDocente
          nombre="idDocente"
          valor={idDocente}
          onSeleccion={(docente) => {
            setIdDocente(docente?.idDocente ?? '');
            if (docente) {
              setNombres(docente.nombres);
              setApellidos(docente.apellidos);
              setCorreo(docente.correoInstitucional ?? '');
            }
          }}
        />
      ) : null}
      <div className="grid grid-cols-2 gap-3">
        <Campo etiqueta="Nombres">
          <input value={nombres} onChange={(e) => setNombres(e.target.value)} required className={inputClase} />
        </Campo>
        <Campo etiqueta="Apellidos">
          <input value={apellidos} onChange={(e) => setApellidos(e.target.value)} required className={inputClase} />
        </Campo>
      </div>
      <Campo etiqueta="Correo (usuario de ingreso)">
        <input
          type="email"
          value={correo}
          onChange={(e) => setCorreo(e.target.value)}
          required
          className={inputClase}
        />
      </Campo>
      <CampoContrasena etiqueta="Contraseña temporal" />
      <Boton tipo="submit" disabled={enviando || roles.length === 0 || (esDocente && !idDocente)}>
        Crear cuenta
      </Boton>
    </form>
  );
}

export function SelectorDocente({
  nombre,
  valor,
  opcional,
  onSeleccion,
}: {
  nombre: string;
  valor?: string;
  opcional?: boolean;
  onSeleccion?: (docente: DocenteSinCuenta | null) => void;
}) {
  const consulta = useQuery({
    queryKey: ['docentes-sin-cuenta'],
    queryFn: () => api<DocenteSinCuenta[]>('/usuarios/docentes-sin-cuenta'),
  });
  const docentes = consulta.data ?? [];
  return (
    <Campo etiqueta={opcional ? 'Vincular ficha docente (solo rol DOCENTE)' : 'Ficha del padrón docente'}>
      <select
        name={nombre}
        className={inputClase}
        required={!opcional}
        {...(valor === undefined ? {} : { value: valor })}
        onChange={(evento) =>
          onSeleccion?.(docentes.find((item) => item.idDocente === evento.target.value) ?? null)
        }
      >
        <option value="">
          {docentes.length ? 'Seleccione un docente sin cuenta' : 'No hay docentes pendientes de cuenta'}
        </option>
        {docentes.map((docente) => (
          <option key={docente.idDocente} value={docente.idDocente}>
            {docente.codigoDocente} — {docente.apellidos}, {docente.nombres}
          </option>
        ))}
      </select>
    </Campo>
  );
}

export function CampoContrasena({ etiqueta }: { etiqueta: string }) {
  const [valor, setValor] = useState(generarContrasenaTemporal);
  return (
    <Campo etiqueta={etiqueta}>
      <div className="flex gap-2">
        <input
          name="contrasena"
          required
          minLength={10}
          value={valor}
          onChange={(evento) => setValor(evento.target.value)}
          className={`${inputClase} font-mono`}
        />
        <Boton variante="secundario" onClick={() => setValor(generarContrasenaTemporal())}>
          Generar
        </Boton>
      </div>
      <span className="text-[11px] text-on-surface-variant">
        Mínimo 10 caracteres con mayúscula, minúscula y número.
      </span>
    </Campo>
  );
}

export function EntregaCredencial({ credencial }: { credencial: Credencial }) {
  const [copiado, setCopiado] = useState(false);
  const texto = `Sistema de Gestión de Carga Lectiva UPLA\nUsuario: ${credencial.correo}\nContraseña temporal: ${credencial.contrasena}\nIngrese en ${window.location.origin} y cambie su contraseña desde "Cambiar contraseña".`;
  return (
    <div className="space-y-3 text-[13px]">
      <p>
        Entregue estas credenciales a <strong>{credencial.nombre}</strong> por un canal institucional. La
        contraseña no se volverá a mostrar.
      </p>
      <pre className="whitespace-pre-wrap rounded-lg border border-outline-variant bg-surface-container-low p-3 font-mono text-[12px]">
        {texto}
      </pre>
      <Boton
        onClick={() => {
          void navigator.clipboard.writeText(texto).then(() => setCopiado(true));
        }}
      >
        {copiado ? 'Copiado' : 'Copiar credenciales'}
      </Boton>
    </div>
  );
}
