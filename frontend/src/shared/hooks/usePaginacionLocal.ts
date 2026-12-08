import { useMemo, useState } from 'react';

/** Paginación en cliente para listados cuyo endpoint aún no expone page/pageSize. */
export function usePaginacionLocal<T>(items: T[], pageSizeInicial = 10) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(pageSizeInicial);
  const total = items.length;
  const totalPages = total === 0 ? 0 : Math.ceil(total / pageSize);
  const pageSegura = totalPages === 0 ? 1 : Math.min(page, totalPages);

  const data = useMemo(
    () => items.slice((pageSegura - 1) * pageSize, pageSegura * pageSize),
    [items, pageSegura, pageSize],
  );

  function reiniciar() {
    setPage(1);
  }

  function cambiarTamano(size: number) {
    setPageSize(size);
    setPage(1);
  }

  return {
    data,
    page: pageSegura,
    pageSize,
    total,
    totalPages,
    setPage,
    setPageSize: cambiarTamano,
    reiniciar,
  };
}
