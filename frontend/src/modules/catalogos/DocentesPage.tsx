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
import { CampoContrasena, Credencial, EntregaCredencial } from '../usuarios/UsuariosPage';

interface Docente {
  idDocente: string;
  dedicacion: string;
  codigoDocente: string;
  nombres: string;
  apellidos: string;
  correoInstitucional: string | null;
  estado: boolean;
  tieneCuenta: boolean;
}
interface Dedicacion {
  idTipoDedicacion: string;
  nombre: string;
}

export function DocentesPage() {
  const { sesion } = useAuth();
  const puedeEditar = tienePermiso(sesion?.permisos, 'docentes:crear');
  const puedeCrearCuenta = tienePermiso(sesion?.permisos, 'usuarios:crear');
  const [paraAcceso, setParaAcceso] = useState<Docente | null>(null);
  const [credencial, setCredencial] = useState<Credencial | null>(null);
  const cliente = useQueryClient();
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [abierto, setAbierto] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const consulta = useQuery({
    queryKey: ['docentes', q, page, pageSize],
    queryFn: () =>
      api<Pagina<Docente>>(
        `/docentes?page=${page}&pageSize=${pageSize}&q=${encodeURIComponent(q)}`,
      ),
  });
  const dedicaciones = useQuery({
    queryKey: ['dedicaciones'],
    queryFn: () => api<Dedicacion[]>('/tipos-dedicacion'),
    enabled: puedeEditar,
  });
  const crear = useMutation({
    mutationFn: (cuerpo: Record<string, string>) =>
      api('/docentes', { method: 'POST', body: JSON.stringify(cuerpo) }),
    onSuccess: async () => {
      setAbierto(false);
      await cliente.invalidateQueries({ queryKey: ['docentes'] });
    },
    onError: (error) => setAviso(mensajeError(error)),
  });
  const desactivar = useMutation({
    mutationFn: (id: string) =>
      api(`/docentes/${id}`, { method: 'PATCH', body: JSON.stringify({ estado: false }) }),
    onSuccess: async () => {
      await cliente.invalidateQueries({ queryKey: ['docentes'] });
    },
  });

  const crearAcceso = useMutation({
    mutationFn: (cuerpo: Record<string, unknown>) =>
      api('/usuarios', { method: 'POST', body: JSON.stringify(cuerpo) }),
    onSuccess: async (_respuesta, cuerpo) => {
      setParaAcceso(null);
      setCredencial({
        nombre: `${String(cuerpo.nombres)} ${String(cuerpo.apellidos)}`,
        correo: String(cuerpo.correo),
        contrasena: String(cuerpo.contrasena),
      });
      await cliente.invalidateQueries({ queryKey: ['docentes'] });
      await cliente.invalidateQueries({ queryKey: ['usuarios'] });
      await cliente.invalidateQueries({ queryKey: ['docentes-sin-cuenta'] });
    },
    onError: (error) => setAviso(mensajeError(error)),
  });

  function enviarAcceso(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!paraAcceso) return;
    const datos = new FormData(evento.currentTarget);
    crearAcceso.mutate({
      nombres: paraAcceso.nombres,
      apellidos: paraAcceso.apellidos,
      correo: String(datos.get('correo') ?? ''),
      contrasena: String(datos.get('contrasena') ?? ''),
      roles: ['DOCENTE'],
      idDocente: paraAcceso.idDocente,
    });
  }

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const datos = new FormData(evento.currentTarget);
    const correo = String(datos.get('correo') ?? '').trim();
    crear.mutate({
      idTipoDedicacion: String(datos.get('dedicacion') ?? ''),
      codigoDocente: String(datos.get('codigo') ?? ''),
      nombres: String(datos.get('nombres') ?? ''),
      apellidos: String(datos.get('apellidos') ?? ''),
      ...(correo ? { correoInstitucional: correo } : {}),
    });
  }

  return (
    <div>
      <PageHeader
        modulo="Padrón docente"
        titulo="Padrón de Docentes y Catedráticos"
        descripcion="Registro académico mínimo y tipo de dedicación. Los topes de horas no se aplican hasta que exista una fuente normativa configurada."
        accion={
          puedeEditar ? (
            <Boton onClick={() => { setAviso(null); setAbierto(true); }}>
              <span className="material-symbols-outlined text-[18px]">person_add</span>
              Registrar docente
            </Boton>
          ) : null
        }
      />
      <div className="space-y-4 p-6">
        <div className="grid gap-3 rounded-xl border border-outline-variant bg-white p-4 shadow-xs md:grid-cols-3">
          <div className="md:col-span-2">
            <Buscador
              valor={q}
              onChange={(valor) => {
                setQ(valor);
                setPage(1);
              }}
              placeholder="Buscar por código, nombre o correo"
            />
          </div>
          <div className="flex items-center text-[12px] text-on-surface-variant">
            {consulta.data?.meta.total ?? 0} docentes en el padrón
          </div>
        </div>
        {!abierto && !paraAcceso ? <Aviso texto={aviso} /> : null}
        <Tabla columnas={['Código', 'Docente', 'Dedicación', 'Correo', 'Acceso al sistema', 'Estado', '']}>
          {(consulta.data?.data ?? []).map((fila) => (
            <tr key={fila.idDocente} className="border-b border-outline-variant/60">
              <td className="px-3 py-2 font-mono text-primary">{fila.codigoDocente}</td>
              <td className="px-3 py-2">{fila.apellidos}, {fila.nombres}</td>
              <td className="px-3 py-2">{fila.dedicacion}</td>
              <td className="px-3 py-2">{fila.correoInstitucional ?? '—'}</td>
              <td className="px-3 py-2 text-[12px]">
                {fila.tieneCuenta ? (
                  <span className="font-semibold text-primary">Con cuenta</span>
                ) : (
                  <span className="text-on-surface-variant">Sin cuenta</span>
                )}
              </td>
              <td className="px-3 py-2"><EstadoPill activo={fila.estado} /></td>
              <td className="space-x-3 px-3 py-2 text-right">
                {puedeCrearCuenta && fila.estado && !fila.tieneCuenta ? (
                  <button
                    type="button"
                    className="text-[12px] font-semibold text-primary"
                    onClick={() => {
                      setAviso(null);
                      setParaAcceso(fila);
                    }}
                  >
                    Crear acceso
                  </button>
                ) : null}
                {puedeEditar && fila.estado ? (
                  <button type="button" className="text-[12px] font-semibold text-primary" onClick={() => desactivar.mutate(fila.idDocente)}>Desactivar</button>
                ) : null}
              </td>
            </tr>
          ))}
          {!consulta.data?.data.length ? <FilaVacia columnas={7} texto="El padrón no tiene docentes para este filtro." /> : null}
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
      <Modal titulo="Registrar docente" abierto={abierto} onCerrar={() => setAbierto(false)}>
        <form className="space-y-3" onSubmit={enviar}>
          <Aviso texto={aviso} />
          <Campo etiqueta="Código institucional"><input name="codigo" required className={inputClase} /></Campo>
          <div className="grid grid-cols-2 gap-3">
            <Campo etiqueta="Nombres"><input name="nombres" required className={inputClase} /></Campo>
            <Campo etiqueta="Apellidos"><input name="apellidos" required className={inputClase} /></Campo>
          </div>
          <Campo etiqueta="Correo institucional"><input name="correo" type="email" className={inputClase} /></Campo>
          <Campo etiqueta="Tipo de dedicación">
            <select name="dedicacion" required className={inputClase}>
              {(dedicaciones.data ?? []).map((item) => (
                <option key={item.idTipoDedicacion} value={item.idTipoDedicacion}>{item.nombre}</option>
              ))}
            </select>
          </Campo>
          <Boton tipo="submit" disabled={crear.isPending}>Guardar docente</Boton>
        </form>
      </Modal>
      <Modal
        titulo="Crear acceso del docente"
        abierto={Boolean(paraAcceso)}
        onCerrar={() => setParaAcceso(null)}
      >
        {paraAcceso ? (
          <form className="space-y-3" onSubmit={enviarAcceso} key={paraAcceso.idDocente}>
            <Aviso texto={aviso} />
            <p className="text-[13px]">
              {paraAcceso.codigoDocente} — {paraAcceso.apellidos}, {paraAcceso.nombres}. Se creará una cuenta con
              rol DOCENTE vinculada a esta ficha.
            </p>
            <Campo etiqueta="Correo (usuario de ingreso)">
              <input
                name="correo"
                type="email"
                required
                defaultValue={paraAcceso.correoInstitucional ?? ''}
                className={inputClase}
              />
            </Campo>
            <CampoContrasena etiqueta="Contraseña temporal" />
            <Boton tipo="submit" disabled={crearAcceso.isPending}>Crear cuenta</Boton>
          </form>
        ) : null}
      </Modal>
      <Modal titulo="Cuenta creada" abierto={Boolean(credencial)} onCerrar={() => setCredencial(null)}>
        {credencial ? <EntregaCredencial credencial={credencial} /> : null}
      </Modal>
    </div>
  );
}
