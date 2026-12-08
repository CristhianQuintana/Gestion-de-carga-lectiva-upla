import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api, Pagina } from '../api/client';

export interface PeriodoOpcion {
  idPeriodo: string;
  codigo: string;
  estado: string;
}

/** Carga periodos desde la API y selecciona por defecto el ACTIVO (no el más reciente por fecha). */
export function usePeriodos(clave = 'periodos') {
  const [idPeriodo, setIdPeriodo] = useState('');
  const consulta = useQuery({
    queryKey: [clave],
    queryFn: () => api<Pagina<PeriodoOpcion>>('/api/v1/periodos?pageSize=50'),
  });
  const vigente = useMemo(
    () => consulta.data?.data.find((fila) => fila.estado === 'ACTIVO') ?? null,
    [consulta.data],
  );
  const periodo = idPeriodo || vigente?.idPeriodo || '';
  const codigoVigente = vigente?.codigo ?? null;
  const sinVigente = Boolean(consulta.data && !vigente);

  return {
    periodos: consulta.data?.data ?? [],
    periodo,
    setIdPeriodo,
    vigente,
    codigoVigente,
    sinVigente,
    cargando: consulta.isLoading,
    error: consulta.error,
  };
}
