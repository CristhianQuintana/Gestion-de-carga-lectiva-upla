import { createContext, useContext, useEffect, useMemo, type ReactNode } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api, EVENTO_SESION_INVALIDA, guardarCsrf, limpiarCsrf, Sesion } from '../api/client';

interface AuthValue {
  sesion?: Sesion;
  cargando: boolean;
  ingresar: (correo: string, contrasena: string) => Promise<void>;
  salir: () => Promise<void>;
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const consulta = useQuery({
    queryKey: ['sesion'],
    queryFn: async () => {
      try {
        const sesion = await api<Sesion>('/autenticacion/sesion');
        guardarCsrf(sesion.csrfToken);
        return sesion;
      } catch {
        return null;
      }
    },
    retry: false,
    staleTime: 60_000,
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    function alExpirar() {
      limpiarCsrf();
      queryClient.setQueryData(['sesion'], null);
    }
    window.addEventListener(EVENTO_SESION_INVALIDA, alExpirar);
    return () => window.removeEventListener(EVENTO_SESION_INVALIDA, alExpirar);
  }, [queryClient]);

  const valor = useMemo<AuthValue>(
    () => ({
      sesion: consulta.data ?? undefined,
      cargando: consulta.isLoading,
      ingresar: async (correo, contrasena) => {
        await queryClient.cancelQueries({ queryKey: ['sesion'] });
        const sesion = await api<Sesion>('/autenticacion/login', {
          method: 'POST',
          body: JSON.stringify({ correo, contrasena }),
        });
        guardarCsrf(sesion.csrfToken);
        queryClient.setQueryData(['sesion'], sesion);
      },
      salir: async () => {
        try {
          await api('/autenticacion/logout', { method: 'POST' });
        } finally {
          limpiarCsrf();
          queryClient.setQueryData(['sesion'], null);
          queryClient.clear();
        }
      },
    }),
    [consulta.data, consulta.isLoading, queryClient],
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
