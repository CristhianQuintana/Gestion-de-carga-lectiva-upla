import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api, Pagina, descargar, tienePermiso } from '../../shared/api/client';
import { useAuth } from '../../shared/auth/AuthProvider';
import { Aviso, Boton, Campo, FilaVacia, PageHeader, Paginacion, Tabla, inputClase, mensajeError } from '../../shared/components/ui';
import { usePaginacionLocal } from '../../shared/hooks/usePaginacionLocal';

interface VersionCorta {
  idVersion: string;
  numero: number;
  estado: string;
}
interface Propuesta {
  idPropuesta: string;
  codigo: string;
  periodo: string;
  versiones: VersionCorta[];
}
interface Cobertura {
  codigo: string;
  estado: string;
  origen: string;
  resumen: { horasRequeridas: number; horasCubiertas: number; horasAsignadas: number; seccionesCubiertas: number; seccionesSinCobertura: number };
  cobertura: { codigoAsignatura: string; asignatura: string; seccion: string; tipo: string; horasRequeridas: number; horasCubiertas: number }[];
}
interface Carga {
  docentes: { docente: string; codigoDocente: string; dedicacion: string; horas: number; alertas: string[] }[];
  sinCobertura: { codigoAsignatura: string; seccion: string; tipo: string; horasRequeridas: number }[];
}

export function ReportesPage() {
  const { sesion } = useAuth();
  const puedeExportar = tienePermiso(sesion?.permisos, 'reportes:exportar');
  const [idVersion, setIdVersion] = useState('');
  const [aviso, setAviso] = useState<string | null>(null);
  const propuestas = useQuery({
    queryKey: ['propuestas', 'reportes'],
    queryFn: () => api<Pagina<Propuesta>>('/api/v1/propuestas?pageSize=50'),
  });
  const opciones = (propuestas.data?.data ?? []).flatMap((propuesta) =>
    propuesta.versiones.map((version) => ({
      idVersion: version.idVersion,
      etiqueta: `${propuesta.codigo} v${version.numero} · ${version.estado}`,
    })),
  );
  const version = idVersion || opciones[0]?.idVersion || '';
  const cobertura = useQuery({
    queryKey: ['reporte-cobertura', version],
    queryFn: () => api<Cobertura>(`/api/v1/reportes/cobertura?idVersion=${version}`),
    enabled: Boolean(version),
  });
  const carga = useQuery({
    queryKey: ['reporte-carga', version],
    queryFn: () => api<Carga>(`/api/v1/reportes/carga-docente?idVersion=${version}`),
    enabled: Boolean(version),
  });
  const resumen = cobertura.data?.resumen;
  const visibles = (cobertura.data?.cobertura ?? []).filter((fila) => fila.horasCubiertas > 0);
  const coberturaPag = usePaginacionLocal(visibles, 10);
  const docentesPag = usePaginacionLocal(carga.data?.docentes ?? [], 10);

  return (
    <div>
      <PageHeader
        modulo="Reportes"
        titulo="Cobertura y carga de la versión"
        descripcion="Los totales salen de la instantánea congelada. No se mezclan con asignaciones posteriores ni con otra versión."
        accion={null}
      />
      <div className="space-y-4 p-6">
        <Campo etiqueta="Versión">
          <select className={inputClase} value={version} onChange={(evento) => setIdVersion(evento.target.value)}>
            {opciones.length === 0 ? (
              <option value="">No hay versiones disponibles para el periodo seleccionado</option>
            ) : null}
            {opciones.map((opcion) => (
              <option key={opcion.idVersion} value={opcion.idVersion}>{opcion.etiqueta}</option>
            ))}
          </select>
        </Campo>
        <Aviso texto={aviso} />
        {opciones.length === 0 ? (
          <p className="rounded border border-outline-variant bg-white px-4 py-6 text-center text-[13px] text-on-surface-variant">
            No hay versiones disponibles. Cree y envíe una propuesta para generar reportes por versión.
          </p>
        ) : null}
        {resumen ? (
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              ['Requeridas', resumen.horasRequeridas],
              ['Cubiertas', resumen.horasCubiertas],
              ['Asignadas', resumen.horasAsignadas],
              ['Sin cobertura', resumen.seccionesSinCobertura],
            ].map(([etiqueta, valor]) => (
              <div key={String(etiqueta)} className="rounded border border-outline-variant bg-white p-3">
                <p className="text-[11px] font-bold uppercase tracking-wider text-outline">{etiqueta}</p>
                <p className="text-[22px] font-bold">{valor}</p>
              </div>
            ))}
          </div>
        ) : null}
        {puedeExportar && version ? (
          <div className="flex gap-2">
            <Boton tipo="button" variante="secundario" onClick={() => { void descargar(`/api/v1/reportes/exportar?idVersion=${version}&formato=csv`, 'cobertura.csv').catch((error) => setAviso(mensajeError(error))); }}>CSV</Boton>
            <Boton tipo="button" variante="secundario" onClick={() => { void descargar(`/api/v1/reportes/exportar?idVersion=${version}&formato=pdf`, 'cobertura.pdf').catch((error) => setAviso(mensajeError(error))); }}>PDF</Boton>
          </div>
        ) : null}
        <Tabla columnas={['Asignatura', 'Sección', 'Tipo', 'Requeridas', 'Cubiertas']}>
          {coberturaPag.data.length === 0 ? (
            <FilaVacia columnas={5} texto="Esta versión todavía no contiene asignaciones registradas." />
          ) : (
            coberturaPag.data.map((fila) => (
              <tr key={`${fila.codigoAsignatura}-${fila.seccion}-${fila.tipo}`} className="border-b border-outline-variant/60">
                <td className="px-3 py-2"><span className="font-mono text-primary">{fila.codigoAsignatura}</span> {fila.asignatura}</td>
                <td className="px-3 py-2">{fila.seccion}</td>
                <td className="px-3 py-2">{fila.tipo}</td>
                <td className="px-3 py-2">{fila.horasRequeridas}</td>
                <td className="px-3 py-2">{fila.horasCubiertas}</td>
              </tr>
            ))
          )}
        </Tabla>
        <Paginacion
          page={coberturaPag.page}
          pageSize={coberturaPag.pageSize}
          total={coberturaPag.total}
          totalPages={coberturaPag.totalPages}
          onPage={coberturaPag.setPage}
          onPageSize={coberturaPag.setPageSize}
        />
        <Tabla columnas={['Docente', 'Dedicación', 'Horas', 'Alertas']}>
          {docentesPag.data.length === 0 ? (
            <FilaVacia columnas={4} texto="Sin carga docente en la versión." />
          ) : (
            docentesPag.data.map((fila) => (
              <tr key={fila.codigoDocente} className="border-b border-outline-variant/60">
                <td className="px-3 py-2">{fila.docente} <span className="font-mono text-primary">{fila.codigoDocente}</span></td>
                <td className="px-3 py-2">{fila.dedicacion}</td>
                <td className="px-3 py-2">{fila.horas}</td>
                <td className="px-3 py-2">{fila.alertas.join(', ') || 'Sin alertas'}</td>
              </tr>
            ))
          )}
        </Tabla>
        <Paginacion
          page={docentesPag.page}
          pageSize={docentesPag.pageSize}
          total={docentesPag.total}
          totalPages={docentesPag.totalPages}
          onPage={docentesPag.setPage}
          onPageSize={docentesPag.setPageSize}
        />
      </div>
    </div>
  );
}
