import { createContext, useContext, useEffect, useMemo, type ReactNode } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api, EVENTO_SESION_INVALIDA, Sesion } from '../api/client';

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
        return await api<Sesion>('/api/v1/autenticacion/sesion');
      } catch {
        return null;
      }
    },
    retry: false,
    staleTime: 60_000,
  });

  useEffect(() => {
    function alExpirar() {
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
        const sesion = await api<Sesion>('/api/v1/autenticacion/login', {
          method: 'POST',
          body: JSON.stringify({ correo, contrasena }),
        });
        queryClient.setQueryData(['sesion'], sesion);
      },
      salir: async () => {
        try {
          await api('/api/v1/autenticacion/logout', { method: 'POST' });
        } finally {
          queryClient.setQueryData(['sesion'], null);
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
