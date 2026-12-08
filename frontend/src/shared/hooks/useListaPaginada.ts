import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api, Pagina } from '../api/client';

/** Paginación de servidor uniforme para listados administrativos. */
export function useListaPaginada<T>(
  clave: string,
  construirUrl: (page: number, pageSize: number, q: string) => string,
  opciones?: { pageSizeInicial?: number; habilitado?: boolean; extraKey?: unknown[] },
) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(opciones?.pageSizeInicial ?? 10);
  const [q, setQ] = useState('');
  const habilitado = opciones?.habilitado ?? true;

  const consulta = useQuery({
    queryKey: [clave, page, pageSize, q, ...(opciones?.extraKey ?? [])],
    queryFn: () => api<Pagina<T>>(construirUrl(page, pageSize, q)),
    enabled: habilitado,
  });

  function cambiarBusqueda(valor: string) {
    setQ(valor);
    setPage(1);
  }

  function cambiarTamano(size: number) {
    setPageSize(size);
    setPage(1);
  }

  const meta = consulta.data?.meta;

  return {
    data: consulta.data?.data ?? [],
    meta,
    page: meta?.page ?? page,
    pageSize: meta?.pageSize ?? pageSize,
    total: meta?.total ?? 0,
    totalPages: meta?.totalPages ?? 0,
    q,
    setPage,
    setPageSize: cambiarTamano,
    setQ: cambiarBusqueda,
    cargando: consulta.isLoading || consulta.isFetching,
    error: consulta.error,
    refetch: consulta.refetch,
  };
}
