import type { ReactNode } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { tienePermiso } from '../shared/api/client';
import { useAuth } from '../shared/auth/AuthProvider';
import { AppShell } from '../shared/components/AppShell';
import { LoginPage } from '../modules/autenticacion/LoginPage';
import { PanelPage } from '../modules/panel/PanelPage';
import { PeriodosPage } from '../modules/catalogos/PeriodosPage';
import { DocentesPage } from '../modules/catalogos/DocentesPage';
import { CatalogosPage } from '../modules/catalogos/CatalogosPage';
import { UsuariosPage } from '../modules/usuarios/UsuariosPage';
import { AuditoriaPage } from '../modules/auditoria/AuditoriaPage';
import { DemandaPage } from '../modules/planificacion/DemandaPage';
import { DisponibilidadPage } from '../modules/planificacion/DisponibilidadPage';
import { PerfilesPage } from '../modules/planificacion/PerfilesPage';
import { ReglasPage } from '../modules/planificacion/ReglasPage';
import { AsignacionPage } from '../modules/asignacion/AsignacionPage';
import { HorarioPage } from '../modules/asignacion/HorarioPage';
import { PropuestasPage } from '../modules/propuesta/PropuestasPage';
import { ReportesPage } from '../modules/propuesta/ReportesPage';
import { EvaluacionPage } from '../modules/propuesta/EvaluacionPage';

function Protegida({ children }: { children: ReactNode }) {
  const { sesion, cargando } = useAuth();
  if (cargando) {
    return <div className="grid h-full place-items-center text-sm text-on-surface-variant">Validando sesión institucional...</div>;
  }
  if (!sesion) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

function ConPermiso({ permiso, children }: { permiso: string; children: ReactNode }) {
  const { sesion } = useAuth();
  const permitido = permiso.split('|').some((item) => tienePermiso(sesion?.permisos, item));
  if (!permitido) {
    return <div className="p-8 text-sm">Su rol no tiene acceso a esta vista. La restricción también se aplica en el servidor.</div>;
  }
  return children;
}

export function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        element={
          <Protegida>
            <AppShell />
          </Protegida>
        }
      >
        <Route index element={<Navigate to="/panel" replace />} />
        <Route path="/panel" element={<ConPermiso permiso="panel:ver"><PanelPage /></ConPermiso>} />
        <Route path="/periodos" element={<ConPermiso permiso="periodos:leer"><PeriodosPage /></ConPermiso>} />
        <Route path="/docentes" element={<ConPermiso permiso="docentes:leer"><DocentesPage /></ConPermiso>} />
        <Route path="/catalogos" element={<ConPermiso permiso="asignaturas:leer"><CatalogosPage /></ConPermiso>} />
        <Route path="/demanda" element={<ConPermiso permiso="demandas:leer"><DemandaPage /></ConPermiso>} />
        <Route path="/disponibilidad" element={<ConPermiso permiso="disponibilidades:leer|disponibilidades:propia"><DisponibilidadPage /></ConPermiso>} />
        <Route path="/perfiles" element={<ConPermiso permiso="perfiles:leer"><PerfilesPage /></ConPermiso>} />
        <Route path="/reglas" element={<ConPermiso permiso="reglas:leer"><ReglasPage /></ConPermiso>} />
        <Route path="/asignacion" element={<ConPermiso permiso="asignaciones:leer|asignaciones:crear|asignaciones:propia"><AsignacionPage /></ConPermiso>} />
        <Route path="/horario" element={<ConPermiso permiso="asignaciones:leer|asignaciones:propia"><HorarioPage /></ConPermiso>} />
        <Route path="/propuestas" element={<ConPermiso permiso="propuestas:leer"><PropuestasPage /></ConPermiso>} />
        <Route path="/reportes" element={<ConPermiso permiso="reportes:leer"><ReportesPage /></ConPermiso>} />
        <Route path="/evaluacion" element={<ConPermiso permiso="evaluacion:leer"><EvaluacionPage /></ConPermiso>} />
        <Route path="/usuarios" element={<ConPermiso permiso="usuarios:leer"><UsuariosPage /></ConPermiso>} />
        <Route path="/auditoria" element={<ConPermiso permiso="auditoria:leer"><AuditoriaPage /></ConPermiso>} />
      </Route>
      <Route path="*" element={<Navigate to="/panel" replace />} />
    </Routes>
  );
}
