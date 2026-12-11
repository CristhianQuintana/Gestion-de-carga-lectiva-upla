import { FormEvent, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { api, iniciales, tienePermiso } from '../api/client';
import { useAuth } from '../auth/AuthProvider';
import { Icon } from './Icon';
import { Aviso, Boton, Campo, Modal, inputClase, mensajeError } from './ui';

type Enlace = {
  to: string;
  etiqueta: string;
  icono: string;
  permiso: string;
  soloPropio?: boolean;
  soloInstitucional?: boolean;
};

const ENLACES: Enlace[] = [
  { to: '/panel', etiqueta: 'Panel de Control', icono: 'dashboard', permiso: 'panel:ver' },
  { to: '/horario', etiqueta: 'Mi horario', icono: 'calendar_view_week', permiso: 'asignaciones:propia', soloPropio: true },
  { to: '/horario', etiqueta: 'Horario lectivo', icono: 'calendar_view_week', permiso: 'asignaciones:leer', soloInstitucional: true },
  { to: '/docentes', etiqueta: 'Padrón Docente', icono: 'person_search', permiso: 'docentes:leer' },
  { to: '/periodos', etiqueta: 'Periodos Académicos', icono: 'calendar_month', permiso: 'periodos:leer' },
  { to: '/catalogos', etiqueta: 'Catálogos Académicos', icono: 'dataset', permiso: 'asignaturas:leer' },
  { to: '/demanda', etiqueta: 'Demanda Académica', icono: 'groups', permiso: 'demandas:leer' },
  { to: '/disponibilidad', etiqueta: 'Mi disponibilidad', icono: 'event_available', permiso: 'disponibilidades:propia', soloPropio: true },
  { to: '/disponibilidad', etiqueta: 'Disponibilidad Docente', icono: 'event_available', permiso: 'disponibilidades:leer', soloInstitucional: true },
  { to: '/perfiles', etiqueta: 'Perfiles Docentes', icono: 'workspace_premium', permiso: 'perfiles:leer' },
  { to: '/reglas', etiqueta: 'Rangos de Carga', icono: 'rule', permiso: 'reglas:leer' },
  { to: '/asignacion', etiqueta: 'Mis asignaciones', icono: 'assignment_ind', permiso: 'asignaciones:propia', soloPropio: true },
  { to: '/asignacion', etiqueta: 'Asignación de Carga', icono: 'assignment_ind', permiso: 'asignaciones:leer|asignaciones:crear', soloInstitucional: true },
  { to: '/propuestas', etiqueta: 'Propuestas', icono: 'fact_check', permiso: 'propuestas:leer' },
  { to: '/reportes', etiqueta: 'Reportes', icono: 'monitoring', permiso: 'reportes:leer' },
  { to: '/evaluacion', etiqueta: 'Evaluación', icono: 'query_stats', permiso: 'evaluacion:leer' },
  { to: '/usuarios', etiqueta: 'Usuarios y Roles', icono: 'manage_accounts', permiso: 'usuarios:leer' },
  { to: '/auditoria', etiqueta: 'Trazabilidad SIU', icono: 'history', permiso: 'auditoria:leer' },
];

const LOGO =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuDcyai3onZ4Wb8ZR_sL0tExjQ1D31ozBMLQJ5hpECyfIELZoeIYsyPYHFvb4744xoc4G15nO-wF2ttAzlG4HZcNuy1gs9KaHxMEl9tdIMApqj1IbCmZVk5WzPmqyFLPlFS-UeZ6ZyLZDMlPtd4rVPRPvR8-GW7OeIFEhU-ilTGGq1wuKVWA6hnb2hZepZOjw1wC0Tdpm7hVCwSClIOQZDUkXGTIzEphoFaCCFQ6hQ93O9lf21UxKbNa';

export function AppShell() {
  const { sesion, salir } = useAuth();
  const navegar = useNavigate();
  const [cambiarClave, setCambiarClave] = useState(false);
  if (!sesion) {
    return null;
  }
  const rol = sesion.roles[0] ?? 'Usuario';
  const visionInstitucional =
    tienePermiso(sesion.permisos, 'asignaciones:leer')
    || tienePermiso(sesion.permisos, 'docentes:leer')
    || tienePermiso(sesion.permisos, 'disponibilidades:leer');

  const visibles = ENLACES.filter((item) => {
    if (item.soloPropio && visionInstitucional) {
      return false;
    }
    if (item.soloInstitucional && !visionInstitucional) {
      return false;
    }
    return item.permiso.split('|').some((permiso) => tienePermiso(sesion.permisos, permiso));
  });

  return (
    <div className="flex h-full flex-col overflow-hidden bg-surface">
      <header className="z-30 flex items-center justify-between border-b border-outline-variant bg-white px-6 py-3 shadow-sm">
        <div className="flex items-center gap-3">
          <img alt="Logotipo institucional UPLA" className="h-8 object-contain" src={LOGO} />
        </div>
        <div className="flex items-center gap-3">
          <button type="button" className="hidden items-center gap-1.5 rounded border border-outline-variant bg-surface-container-low px-3 py-1.5 text-[12px] font-medium text-primary sm:inline-flex" title="Soporte TI">
            <Icon name="support_agent" className="text-[16px]" />
            Soporte TI
          </button>
          <div className="flex items-center gap-2 pl-1">
            <div className="flex h-8 w-8 items-center justify-center rounded bg-primary-container text-[11px] font-bold text-white">
              {iniciales(sesion.nombres, sesion.apellidos)}
            </div>
            <div className="hidden flex-col text-left xl:flex">
              <span className="text-[12px] font-bold leading-tight">{sesion.nombres} {sesion.apellidos}</span>
              <span className="text-[11px] text-outline">{rol}</span>
            </div>
          </div>
          <button
            type="button"
            className="rounded-lg p-1.5 text-on-surface-variant hover:bg-surface-container-low hover:text-primary"
            title="Cambiar contraseña"
            onClick={() => setCambiarClave(true)}
          >
            <Icon name="key" />
          </button>
          <button
            type="button"
            className="rounded-lg p-1.5 text-on-surface-variant hover:bg-surface-container-low hover:text-primary"
            title="Cerrar sesión"
            onClick={() => {
              void salir().then(() => navegar('/login'));
            }}
          >
            <Icon name="logout" />
          </button>
        </div>
      </header>
      <div className="flex min-h-0 flex-1">
        <aside className="flex w-60 shrink-0 flex-col border-r border-outline-variant bg-white">
          <div className="p-3">
            <div className="mb-2 rounded bg-surface-container-low px-3 py-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-outline">Módulos</span>
            </div>
            <nav className="space-y-1">
              {visibles.map((item) => (
                <NavLink
                  key={`${item.to}-${item.etiqueta}`}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 rounded px-3 py-2 text-[12px] font-medium transition ${
                      isActive
                        ? 'bg-primary-container font-semibold text-white shadow-sm'
                        : 'text-on-surface-variant hover:bg-surface-container-low hover:text-primary'
                    }`
                  }
                >
                  <Icon name={item.icono} className="text-[18px]" />
                  <span>{item.etiqueta}</span>
                </NavLink>
              ))}
            </nav>
          </div>
        </aside>
        <main className="min-w-0 flex-1 overflow-y-auto bg-background">
          <Outlet />
        </main>
      </div>
      <Modal titulo="Cambiar contraseña" abierto={cambiarClave} onCerrar={() => setCambiarClave(false)}>
        {cambiarClave ? <CambiarContrasenaPropia onListo={() => setCambiarClave(false)} /> : null}
      </Modal>
    </div>
  );
}

function CambiarContrasenaPropia({ onListo }: { onListo: () => void }) {
  const [aviso, setAviso] = useState<string | null>(null);
  const cambiar = useMutation({
    mutationFn: (cuerpo: { actual: string; nueva: string }) =>
      api('/mi-cuenta/contrasena', { method: 'PATCH', body: JSON.stringify(cuerpo) }),
    onSuccess: onListo,
    onError: (error) => setAviso(mensajeError(error)),
  });

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const datos = new FormData(evento.currentTarget);
    const nueva = String(datos.get('nueva') ?? '');
    if (nueva !== String(datos.get('confirmacion') ?? '')) {
      setAviso('La confirmación no coincide con la nueva contraseña.');
      return;
    }
    setAviso(null);
    cambiar.mutate({ actual: String(datos.get('actual') ?? ''), nueva });
  }

  return (
    <form className="space-y-3" onSubmit={enviar}>
      <Aviso texto={aviso} />
      <Campo etiqueta="Contraseña actual">
        <input name="actual" type="password" required autoComplete="current-password" className={inputClase} />
      </Campo>
      <Campo etiqueta="Nueva contraseña">
        <input name="nueva" type="password" required minLength={10} autoComplete="new-password" className={inputClase} />
      </Campo>
      <Campo etiqueta="Confirmar nueva contraseña">
        <input name="confirmacion" type="password" required minLength={10} autoComplete="new-password" className={inputClase} />
      </Campo>
      <p className="text-[11px] text-on-surface-variant">
        Mínimo 10 caracteres con mayúscula, minúscula y número. Se cerrarán sus otras sesiones abiertas.
      </p>
      <Boton tipo="submit" disabled={cambiar.isPending}>Guardar contraseña</Boton>
    </form>
  );
}
