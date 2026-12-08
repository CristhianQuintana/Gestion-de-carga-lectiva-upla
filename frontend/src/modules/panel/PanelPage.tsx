import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { api } from '../../shared/api/client';
import { useAuth } from '../../shared/auth/AuthProvider';

interface Resumen {
  modo: 'docente' | 'institucional';
  periodoActivo: string | null;
  conteos: {
    periodos: number;
    docentes: number;
    asignaturas: number;
    secciones: number;
    demandasDocumentadas: number;
    demandasNoSustentadas: number;
    docentesSinDisponibilidad: number;
    reglasPendientes: number;
  } | null;
  propia: {
    asignaciones: number;
    horasAsignadas: number;
    bloques: number;
  } | null;
  docenteVinculado: { codigoDocente: string; nombre: string } | null;
  alcance: string;
}

const TARJETAS: { clave: keyof NonNullable<Resumen['conteos']>; etiqueta: string; icono: string }[] = [
  { clave: 'periodos', etiqueta: 'Periodos', icono: 'calendar_month' },
  { clave: 'docentes', etiqueta: 'Docentes activos', icono: 'badge' },
  { clave: 'asignaturas', etiqueta: 'Asignaturas', icono: 'menu_book' },
  { clave: 'secciones', etiqueta: 'Secciones', icono: 'account_tree' },
  { clave: 'demandasDocumentadas', etiqueta: 'Demandas documentadas', icono: 'fact_check' },
  { clave: 'demandasNoSustentadas', etiqueta: 'Demandas no sustentadas', icono: 'report' },
  { clave: 'docentesSinDisponibilidad', etiqueta: 'Docentes sin franjas', icono: 'event_busy' },
  { clave: 'reglasPendientes', etiqueta: 'Reglas pendientes', icono: 'gavel' },
];

export function PanelPage() {
  const { sesion } = useAuth();
  const consulta = useQuery({
    queryKey: ['panel'],
    queryFn: () => api<Resumen>('/api/v1/panel/resumen'),
  });
  const conteos = consulta.data?.conteos;
  const esDocente = consulta.data?.modo === 'docente';

  return (
    <div className="space-y-5 p-5">
      <div className="flex flex-col justify-between gap-4 rounded border border-outline-variant bg-white p-4 shadow-sm md:flex-row md:items-center">
        <div>
          <span className="rounded bg-surface-container px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-primary">
            Panel
          </span>
          <h1 className="mt-1 text-lg font-bold">
            Bienvenido, {sesion?.nombres} {sesion?.apellidos}
          </h1>
          <p className="text-[13px] text-on-surface-variant">
            {sesion?.roles.join(' · ')} — Facultad de Medicina Humana
            {consulta.data?.periodoActivo
              ? ` · Periodo ${consulta.data.periodoActivo}`
              : consulta.isSuccess
                ? ' · No hay un periodo académico vigente configurado'
                : ''}
          </p>
        </div>
        {esDocente ? (
          <Link
            to="/horario"
            className="inline-flex items-center gap-2 rounded bg-primary px-4 py-2 text-[13px] font-semibold text-white"
          >
            <span className="material-symbols-outlined text-[18px]">calendar_view_week</span>
            Ver mi horario
          </Link>
        ) : null}
      </div>
      {consulta.data?.docenteVinculado ? (
        <div className="rounded border border-outline-variant bg-white p-4 text-[13px]">
          Ficha vinculada: <strong>{consulta.data.docenteVinculado.nombre}</strong> (
          {consulta.data.docenteVinculado.codigoDocente})
        </div>
      ) : null}
      {esDocente && consulta.data?.propia ? (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
          {[
            ['Asignaciones activas', consulta.data.propia.asignaciones, 'assignment_ind'],
            ['Horas asignadas', consulta.data.propia.horasAsignadas, 'schedule'],
            ['Bloques horarios', consulta.data.propia.bloques, 'view_week'],
          ].map(([etiqueta, valor, icono]) => (
            <div key={String(etiqueta)} className="rounded border border-outline-variant bg-white p-3.5 shadow-sm">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-outline">{etiqueta}</span>
                <span className="material-symbols-outlined text-base text-primary">{icono}</span>
              </div>
              <div className="text-[22px] font-bold">{valor}</div>
            </div>
          ))}
        </div>
      ) : null}
      {!esDocente ? (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
          {TARJETAS.map((tarjeta) => (
            <div key={tarjeta.clave} className="rounded border border-outline-variant bg-white p-3.5 shadow-sm">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-outline">{tarjeta.etiqueta}</span>
                <span className="material-symbols-outlined text-base text-primary">{tarjeta.icono}</span>
              </div>
              <div className="text-[22px] font-bold">{conteos ? conteos[tarjeta.clave] : '—'}</div>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
