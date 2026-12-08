import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api, Pagina } from '../../shared/api/client';
import { Buscador, FilaVacia, PageHeader, Paginacion, Tabla } from '../../shared/components/ui';

interface Evento {
  idEvento: string;
  entidad: string;
  accion: string;
  fecha: string;
  usuario: string | null;
  referenciaId: string;
}

export function AuditoriaPage() {
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const consulta = useQuery({
    queryKey: ['auditoria', q, page, pageSize],
    queryFn: () =>
      api<Pagina<Evento>>(
        `/api/v1/auditoria?page=${page}&pageSize=${pageSize}&q=${encodeURIComponent(q)}`,
      ),
  });
  return (
    <div>
      <PageHeader
        modulo="Trazabilidad"
        titulo="Registro de auditoría"
        descripcion="Eventos de acceso y cambios administrativos. No se almacenan contraseñas, cookies ni tokens."
      />
      <div className="space-y-4 p-6">
        <Buscador
          valor={q}
          onChange={(valor) => {
            setQ(valor);
            setPage(1);
          }}
          placeholder="Buscar por entidad, acción o usuario"
        />
        <Tabla columnas={['Fecha', 'Usuario', 'Entidad', 'Acción', 'Referencia']}>
          {(consulta.data?.data ?? []).map((fila) => (
            <tr key={fila.idEvento} className="border-b border-outline-variant/60">
              <td className="px-3 py-2">{new Date(fila.fecha).toLocaleString('es-PE')}</td>
              <td className="px-3 py-2">{fila.usuario ?? '—'}</td>
              <td className="px-3 py-2">{fila.entidad}</td>
              <td className="px-3 py-2 font-semibold">{fila.accion}</td>
              <td className="px-3 py-2 font-mono">{fila.referenciaId}</td>
            </tr>
          ))}
          {!consulta.data?.data.length ? <FilaVacia columnas={5} texto="Aún no hay eventos visibles." /> : null}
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
    </div>
  );
}
