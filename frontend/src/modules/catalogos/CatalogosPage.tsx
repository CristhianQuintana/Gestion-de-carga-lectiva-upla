import { FormEvent, useState, type ReactNode } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, Pagina, tienePermiso } from '../../shared/api/client';
import { useAuth } from '../../shared/auth/AuthProvider';
import { useListaPaginada } from '../../shared/hooks/useListaPaginada';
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

type Pestana = 'asignaturas' | 'ciclos' | 'secciones' | 'componentes';

interface Ciclo { idCiclo: string; nombre: string; descripcion: string | null; estado: boolean; asignaturas: number }
interface Asignatura {
  idAsignatura: string; ciclo: string; codigo: string; nombre: string;
  horasTeoricas: number | null; horasPracticas: number | null; estado: boolean;
}
interface Seccion {
  idSeccion: string; asignatura: string; periodo: string; codigo: string;
  numeroVacantes: number | null; estado: string; componentes: number;
}
interface Componente {
  idComponente: string; seccion: string; tipoComponente: string; grupo: string; horasRequeridas: number | null; estado: boolean;
}

export function CatalogosPage() {
  const { sesion } = useAuth();
  const [pestana, setPestana] = useState<Pestana>('asignaturas');
  const pestanas: { id: Pestana; etiqueta: string; permiso: string }[] = [
    { id: 'asignaturas', etiqueta: 'Asignaturas', permiso: 'asignaturas:leer' },
    { id: 'ciclos', etiqueta: 'Ciclos', permiso: 'ciclos:leer' },
    { id: 'secciones', etiqueta: 'Secciones', permiso: 'secciones:leer' },
    { id: 'componentes', etiqueta: 'Componentes', permiso: 'componentes:leer' },
  ];
  return (
    <div>
      <PageHeader
        modulo="Catálogos académicos"
        titulo="Catálogo maestro de asignaturas, ciclos, secciones y componentes"
        descripcion="La teoría y la práctica se registran como componentes separados. El código de sección es único dentro de la asignatura y el periodo."
      />
      <div className="flex gap-6 overflow-x-auto border-b border-outline-variant bg-white px-6">
        {pestanas.filter((item) => tienePermiso(sesion?.permisos, item.permiso)).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setPestana(item.id)}
            className={`whitespace-nowrap border-b-2 py-3 text-[13px] font-semibold ${
              pestana === item.id ? 'border-primary text-primary' : 'border-transparent text-on-surface-variant'
            }`}
          >
            {item.etiqueta}
          </button>
        ))}
      </div>
      <div className="p-6">
        {pestana === 'asignaturas' ? <Asignaturas /> : null}
        {pestana === 'ciclos' ? <Ciclos /> : null}
        {pestana === 'secciones' ? <Secciones /> : null}
        {pestana === 'componentes' ? <Componentes /> : null}
      </div>
    </div>
  );
}

function Asignaturas() {
  const { sesion } = useAuth();
  const puede = tienePermiso(sesion?.permisos, 'asignaturas:crear');
  const cliente = useQueryClient();
  const [abierto, setAbierto] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const [incluyePractica, setIncluyePractica] = useState(true);
  const lista = useListaPaginada<Asignatura>(
    'asignaturas',
    (page, pageSize, q) =>
      `/api/v1/asignaturas?page=${page}&pageSize=${pageSize}&q=${encodeURIComponent(q)}`,
  );
  const ciclos = useQuery({
    queryKey: ['ciclos', 'opciones'],
    queryFn: () => api<Pagina<Ciclo>>('/api/v1/ciclos?pageSize=100'),
    enabled: puede,
  });
  const crear = useMutation({
    mutationFn: (cuerpo: Record<string, unknown>) =>
      api('/api/v1/asignaturas', { method: 'POST', body: JSON.stringify(cuerpo) }),
    onSuccess: async () => {
      setAbierto(false);
      setIncluyePractica(true);
      await cliente.invalidateQueries({ queryKey: ['asignaturas'] });
    },
    onError: (error) => setAviso(mensajeError(error)),
  });
  return (
    <Bloque
      boton={puede ? 'Registrar asignatura' : null}
      onAbrir={() => { setAviso(null); setIncluyePractica(true); setAbierto(true); }}
      busqueda={lista.q}
      onBusqueda={lista.setQ}
      placeholder="Buscar por código o nombre"
    >
      <Tabla columnas={['Código', 'Asignatura', 'Ciclo', 'Horas teoría', 'Horas práctica', 'Estado']}>
        {lista.data.map((fila) => (
          <tr key={fila.idAsignatura} className="border-b border-outline-variant/60">
            <td className="px-3 py-2 font-mono text-primary">{fila.codigo}</td>
            <td className="px-3 py-2">{fila.nombre}</td>
            <td className="px-3 py-2">{fila.ciclo}</td>
            <td className="px-3 py-2">{fila.horasTeoricas ?? '—'}</td>
            <td className="px-3 py-2">{fila.horasPracticas ?? 'Solo teoría'}</td>
            <td className="px-3 py-2"><EstadoPill activo={fila.estado} /></td>
          </tr>
        ))}
        {!lista.data.length ? <FilaVacia columnas={6} texto="No hay asignaturas registradas." /> : null}
      </Tabla>
      <Paginacion
        page={lista.page}
        pageSize={lista.pageSize}
        total={lista.total}
        totalPages={lista.totalPages}
        onPage={lista.setPage}
        onPageSize={lista.setPageSize}
      />
      <Modal titulo="Registrar asignatura" abierto={abierto} onCerrar={() => setAbierto(false)}>
        <form className="space-y-3" onSubmit={(evento) => enviar(evento, (datos) => {
          const teoricas = numero(datos, 'horasTeoricas');
          const practicas = incluyePractica ? numero(datos, 'horasPracticas') : undefined;
          crear.mutate({
            idCiclo: texto(datos, 'idCiclo'),
            codigo: texto(datos, 'codigo'),
            nombre: texto(datos, 'nombre'),
            ...(teoricas != null ? { horasTeoricas: teoricas } : {}),
            ...(incluyePractica && practicas != null ? { horasPracticas: practicas } : {}),
            incluyePractica,
          });
        })}>
          <Aviso texto={aviso} />
          <Campo etiqueta="Ciclo">
            <select name="idCiclo" required className={inputClase}>
              {(ciclos.data?.data ?? []).map((ciclo) => <option key={ciclo.idCiclo} value={ciclo.idCiclo}>{ciclo.nombre}</option>)}
            </select>
          </Campo>
          <Campo etiqueta="Código"><input name="codigo" required className={inputClase} /></Campo>
          <Campo etiqueta="Nombre"><input name="nombre" required className={inputClase} /></Campo>
          <Campo etiqueta="Horas teóricas">
            <input name="horasTeoricas" type="number" min="0" step="0.5" className={inputClase} required />
          </Campo>
          <label className="flex items-center gap-2 text-[13px]">
            <input
              type="checkbox"
              checked={incluyePractica}
              onChange={(evento) => setIncluyePractica(evento.target.checked)}
            />
            ¿La asignatura incluye componente práctico?
          </label>
          {incluyePractica ? (
            <Campo etiqueta="Horas prácticas">
              <input name="horasPracticas" type="number" min="0" step="0.5" className={inputClase} required />
            </Campo>
          ) : (
            <p className="text-[12px] text-on-surface-variant">
              Solo se registrará componente teórico. Los horarios de cada componente se definen al asignar la carga.
            </p>
          )}
          <Boton tipo="submit">Guardar</Boton>
        </form>
      </Modal>
    </Bloque>
  );
}

function Ciclos() {
  const { sesion } = useAuth();
  const puede = tienePermiso(sesion?.permisos, 'ciclos:crear');
  const cliente = useQueryClient();
  const [abierto, setAbierto] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const lista = useListaPaginada<Ciclo>(
    'ciclos',
    (page, pageSize, q) =>
      `/api/v1/ciclos?page=${page}&pageSize=${pageSize}&q=${encodeURIComponent(q)}`,
  );
  const crear = useMutation({
    mutationFn: (cuerpo: Record<string, string>) => api('/api/v1/ciclos', { method: 'POST', body: JSON.stringify(cuerpo) }),
    onSuccess: async () => {
      setAbierto(false);
      await cliente.invalidateQueries({ queryKey: ['ciclos'] });
    },
    onError: (error) => setAviso(mensajeError(error)),
  });
  return (
    <Bloque
      boton={puede ? 'Registrar ciclo' : null}
      onAbrir={() => setAbierto(true)}
      busqueda={lista.q}
      onBusqueda={lista.setQ}
      placeholder="Buscar ciclo"
    >
      <Tabla columnas={['Ciclo', 'Descripción', 'Asignaturas', 'Estado']}>
        {lista.data.map((fila) => (
          <tr key={fila.idCiclo} className="border-b border-outline-variant/60">
            <td className="px-3 py-2 font-semibold">{fila.nombre}</td>
            <td className="px-3 py-2">{fila.descripcion ?? '—'}</td>
            <td className="px-3 py-2">{fila.asignaturas}</td>
            <td className="px-3 py-2"><EstadoPill activo={fila.estado} /></td>
          </tr>
        ))}
        {!lista.data.length ? <FilaVacia columnas={4} texto="No hay ciclos registrados." /> : null}
      </Tabla>
      <Paginacion
        page={lista.page}
        pageSize={lista.pageSize}
        total={lista.total}
        totalPages={lista.totalPages}
        onPage={lista.setPage}
        onPageSize={lista.setPageSize}
      />
      <Modal titulo="Registrar ciclo" abierto={abierto} onCerrar={() => setAbierto(false)}>
        <form className="space-y-3" onSubmit={(evento) => enviar(evento, (datos) => crear.mutate({ nombre: texto(datos, 'nombre'), descripcion: texto(datos, 'descripcion') }))}>
          <Aviso texto={aviso} />
          <Campo etiqueta="Nombre"><input name="nombre" required className={inputClase} placeholder="Ciclo I" /></Campo>
          <Campo etiqueta="Descripción"><input name="descripcion" className={inputClase} /></Campo>
          <Boton tipo="submit">Guardar</Boton>
        </form>
      </Modal>
    </Bloque>
  );
}

function Secciones() {
  const { sesion } = useAuth();
  const puede = tienePermiso(sesion?.permisos, 'secciones:crear');
  const cliente = useQueryClient();
  const [abierto, setAbierto] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const lista = useListaPaginada<Seccion>(
    'secciones',
    (page, pageSize, q) =>
      `/api/v1/secciones?page=${page}&pageSize=${pageSize}&q=${encodeURIComponent(q)}`,
  );
  const asignaturas = useQuery({
    queryKey: ['asignaturas', 'opciones'],
    queryFn: () => api<Pagina<Asignatura>>('/api/v1/asignaturas?pageSize=100'),
    enabled: puede,
  });
  const periodos = useQuery({
    queryKey: ['periodos', 'opciones'],
    queryFn: () => api<Pagina<{ idPeriodo: string; codigo: string }>>('/api/v1/periodos?pageSize=100'),
    enabled: puede,
  });
  const crear = useMutation({
    mutationFn: (cuerpo: Record<string, unknown>) => api('/api/v1/secciones', { method: 'POST', body: JSON.stringify(cuerpo) }),
    onSuccess: async () => {
      setAbierto(false);
      await cliente.invalidateQueries({ queryKey: ['secciones'] });
    },
    onError: (error) => setAviso(mensajeError(error)),
  });
  return (
    <Bloque
      boton={puede ? 'Registrar sección' : null}
      onAbrir={() => setAbierto(true)}
      busqueda={lista.q}
      onBusqueda={lista.setQ}
      placeholder="Buscar sección o asignatura"
    >
      <Tabla columnas={['Sección', 'Asignatura', 'Periodo', 'Vacantes', 'Componentes', 'Estado']}>
        {lista.data.map((fila) => (
          <tr key={fila.idSeccion} className="border-b border-outline-variant/60">
            <td className="px-3 py-2 font-mono text-primary">{fila.codigo}</td>
            <td className="px-3 py-2">{fila.asignatura}</td>
            <td className="px-3 py-2">{fila.periodo}</td>
            <td className="px-3 py-2">{fila.numeroVacantes ?? '—'}</td>
            <td className="px-3 py-2">{fila.componentes}</td>
            <td className="px-3 py-2">{fila.estado}</td>
          </tr>
        ))}
        {!lista.data.length ? <FilaVacia columnas={6} texto="No hay secciones registradas." /> : null}
      </Tabla>
      <Paginacion
        page={lista.page}
        pageSize={lista.pageSize}
        total={lista.total}
        totalPages={lista.totalPages}
        onPage={lista.setPage}
        onPageSize={lista.setPageSize}
      />
      <Modal titulo="Registrar sección" abierto={abierto} onCerrar={() => setAbierto(false)}>
        <form className="space-y-3" onSubmit={(evento) => enviar(evento, (datos) => crear.mutate({
          idAsignatura: texto(datos, 'idAsignatura'),
          idPeriodo: texto(datos, 'idPeriodo'),
          codigo: texto(datos, 'codigo'),
          numeroVacantes: numero(datos, 'vacantes'),
          estado: texto(datos, 'estado'),
        }))}>
          <Aviso texto={aviso} />
          <Campo etiqueta="Asignatura">
            <select name="idAsignatura" required className={inputClase}>
              {(asignaturas.data?.data ?? []).map((item) => <option key={item.idAsignatura} value={item.idAsignatura}>{item.codigo} — {item.nombre}</option>)}
            </select>
          </Campo>
          <Campo etiqueta="Periodo">
            <select name="idPeriodo" required className={inputClase}>
              {(periodos.data?.data ?? []).map((item) => <option key={item.idPeriodo} value={item.idPeriodo}>{item.codigo}</option>)}
            </select>
          </Campo>
          <Campo etiqueta="Código de sección"><input name="codigo" required className={inputClase} placeholder="A" /></Campo>
          <Campo etiqueta="Vacantes"><input name="vacantes" type="number" min="0" className={inputClase} /></Campo>
          <Campo etiqueta="Estado">
            <select name="estado" className={inputClase}>
              {['PLANIFICADA', 'ACTIVA', 'CERRADA', 'INACTIVA'].map((item) => <option key={item}>{item}</option>)}
            </select>
          </Campo>
          <Boton tipo="submit">Guardar</Boton>
        </form>
      </Modal>
    </Bloque>
  );
}

function Componentes() {
  const { sesion } = useAuth();
  const puede = tienePermiso(sesion?.permisos, 'componentes:crear');
  const cliente = useQueryClient();
  const [abierto, setAbierto] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const lista = useListaPaginada<Componente>(
    'componentes',
    (page, pageSize) => `/api/v1/componentes?page=${page}&pageSize=${pageSize}`,
  );
  const secciones = useQuery({
    queryKey: ['secciones', 'opciones'],
    queryFn: () => api<Pagina<Seccion>>('/api/v1/secciones?pageSize=100'),
    enabled: puede,
  });
  const crear = useMutation({
    mutationFn: (cuerpo: Record<string, unknown>) => api('/api/v1/componentes', { method: 'POST', body: JSON.stringify(cuerpo) }),
    onSuccess: async () => {
      setAbierto(false);
      await cliente.invalidateQueries({ queryKey: ['componentes'] });
    },
    onError: (error) => setAviso(mensajeError(error)),
  });
  return (
    <Bloque boton={puede ? 'Registrar componente' : null} onAbrir={() => setAbierto(true)}>
      <Tabla columnas={['Sección', 'Tipo', 'Grupo', 'Horas requeridas', 'Estado']}>
        {lista.data.map((fila) => (
          <tr key={fila.idComponente} className="border-b border-outline-variant/60">
            <td className="px-3 py-2">{fila.seccion}</td>
            <td className="px-3 py-2 font-semibold">{fila.tipoComponente}</td>
            <td className="px-3 py-2">{fila.grupo}</td>
            <td className="px-3 py-2">{fila.horasRequeridas}</td>
            <td className="px-3 py-2"><EstadoPill activo={fila.estado} /></td>
          </tr>
        ))}
        {!lista.data.length ? <FilaVacia columnas={5} texto="No hay componentes registrados." /> : null}
      </Tabla>
      <Paginacion
        page={lista.page}
        pageSize={lista.pageSize}
        total={lista.total}
        totalPages={lista.totalPages}
        onPage={lista.setPage}
        onPageSize={lista.setPageSize}
      />
      <Modal titulo="Registrar componente" abierto={abierto} onCerrar={() => setAbierto(false)}>
        <form className="space-y-3" onSubmit={(evento) => enviar(evento, (datos) => crear.mutate({
          idSeccion: texto(datos, 'idSeccion'),
          tipoComponente: texto(datos, 'tipo'),
          grupo: texto(datos, 'grupo') || 'UNICO',
          horasRequeridas: numero(datos, 'horas'),
        }))}>
          <Aviso texto={aviso} />
          <Campo etiqueta="Sección">
            <select name="idSeccion" required className={inputClase}>
              {(secciones.data?.data ?? []).map((item) => (
                <option key={item.idSeccion} value={item.idSeccion}>{item.asignatura} / {item.codigo}</option>
              ))}
            </select>
          </Campo>
          <Campo etiqueta="Tipo">
            <select name="tipo" className={inputClase}>
              <option value="TEORIA">TEORIA</option>
              <option value="PRACTICA">PRACTICA</option>
            </select>
          </Campo>
          <Campo etiqueta="Grupo / bloque">
            <input name="grupo" className={inputClase} defaultValue="UNICO" maxLength={30} placeholder="UNICO, A, B…" />
          </Campo>
          <Campo etiqueta="Horas requeridas"><input name="horas" required type="number" min="0.5" step="0.5" className={inputClase} /></Campo>
          <Boton tipo="submit">Guardar</Boton>
        </form>
      </Modal>
    </Bloque>
  );
}

function Bloque({
  boton,
  onAbrir,
  children,
  busqueda,
  onBusqueda,
  placeholder,
}: {
  boton: string | null;
  onAbrir: () => void;
  children: ReactNode;
  busqueda?: string;
  onBusqueda?: (valor: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {onBusqueda != null && busqueda != null ? (
          <div className="min-w-[240px] flex-1">
            <Buscador valor={busqueda} onChange={onBusqueda} placeholder={placeholder ?? 'Buscar'} />
          </div>
        ) : <div />}
        {boton ? <Boton onClick={onAbrir}>{boton}</Boton> : null}
      </div>
      {children}
    </div>
  );
}

function enviar(evento: FormEvent<HTMLFormElement>, accion: (datos: FormData) => void) {
  evento.preventDefault();
  accion(new FormData(evento.currentTarget));
}

function texto(datos: FormData, nombre: string): string {
  return String(datos.get(nombre) ?? '');
}

function numero(datos: FormData, nombre: string): number | undefined {
  const valor = String(datos.get(nombre) ?? '').trim();
  if (!valor) {
    return undefined;
  }
  return Number(valor);
}
