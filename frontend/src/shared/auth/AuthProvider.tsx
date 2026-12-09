import { createContext, useContext, useEffect, useMemo, type ReactNode } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  api,
  EVENTO_SESION_INVALIDA,
  guardarTokens,
  limpiarTokens,
  Sesion,
  tieneSesionLocal,
} from '../api/client';

interface AuthValue {
  sesion?: Sesion;
  cargando: boolean;
  ingresar: (correo: string, contrasena: string) => Promise<void>;
  salir: () => Promise<void>;
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const debeValidar = tieneSesionLocal();
  const consulta = useQuery({
    queryKey: ['sesion'],
    queryFn: async () => {
      try {
        const sesion = await api<Sesion>('/autenticacion/sesion');
        guardarTokens(sesion);
        return sesion;
      } catch {
        limpiarTokens();
        return null;
      }
    },
    enabled: debeValidar,
    retry: false,
    staleTime: 60_000,
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    function alExpirar() {
      limpiarTokens();
      queryClient.setQueryData(['sesion'], null);
    }
    window.addEventListener(EVENTO_SESION_INVALIDA, alExpirar);
    return () => window.removeEventListener(EVENTO_SESION_INVALIDA, alExpirar);
  }, [queryClient]);

  const valor = useMemo<AuthValue>(
    () => ({
      sesion: consulta.data ?? undefined,
      // Sin token local no hay nada que validar: ir directo al login.
      cargando: debeValidar && (consulta.isLoading || consulta.isFetching) && consulta.data === undefined,
      ingresar: async (correo, contrasena) => {
        await queryClient.cancelQueries({ queryKey: ['sesion'] });
        const sesion = await api<Sesion>('/autenticacion/login', {
          method: 'POST',
          body: JSON.stringify({ correo, contrasena }),
        });
        guardarTokens(sesion);
        queryClient.setQueryData(['sesion'], sesion);
      },
      salir: async () => {
        try {
          await api('/autenticacion/logout', { method: 'POST' });
        } finally {
          limpiarTokens();
          queryClient.setQueryData(['sesion'], null);
          queryClient.clear();
        }
      },
    }),
    [consulta.data, consulta.isLoading, consulta.isFetching, debeValidar, queryClient],
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthValue {
  const valor = useContext(AuthContext);
  if (!valor) {
    throw new Error('useAuth debe usarse dentro de AuthProvider.');
  }
  return valor;
}
