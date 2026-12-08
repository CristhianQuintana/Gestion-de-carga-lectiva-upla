export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

function leerCookie(nombre: string): string | null {
  const encontrada = document.cookie
    .split('; ')
    .find((item) => item.startsWith(`${nombre}=`));
  if (!encontrada) {
    return null;
  }
  return decodeURIComponent(encontrada.slice(nombre.length + 1));
}

/**
 * Base de la API (incluye el prefijo /api/v1).
 * Local: /api/v1 (proxy Vite) | Render: https://backend-eodu.onrender.com/api/v1
 * Los callers deben usar rutas relativas sin repetir /api/v1 (p. ej. /autenticacion/login).
 */
const configured = String(import.meta.env.VITE_API_URL ?? '').trim();
const base = (configured || '/api/v1').replace(/\/$/, '');

/** Emite cuando el backend responde 401 para limpiar la sesión en AuthProvider. */
export const EVENTO_SESION_INVALIDA = 'upla:sesion-invalida';

/** Construye URL absoluta a partir de una ruta relativa al prefijo de la API. */
export function apiUrl(path: string): string {
  const relativa = path.startsWith('/') ? path : `/${path}`;
  return `${base}${relativa}`;
}

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const metodo = (init.method ?? 'GET').toUpperCase();
  const headers = new Headers(init.headers);
  const esFormData = typeof FormData !== 'undefined' && init.body instanceof FormData;
  if (init.body && !headers.has('Content-Type') && !esFormData) {
    headers.set('Content-Type', 'application/json');
  }
  if (metodo !== 'GET' && metodo !== 'HEAD') {
    const csrf = leerCookie('upla_csrf');
    if (csrf) {
      headers.set('X-CSRF-Token', csrf);
    }
  }
  const respuesta = await fetch(apiUrl(path), {
    ...init,
    headers,
    credentials: 'include',
  });
  if (respuesta.status === 204) {
    return undefined as T;
  }
  const cuerpo = (await respuesta.json().catch(() => ({}))) as {
    message?: string | string[];
  };
  if (!respuesta.ok) {
    if (respuesta.status === 401 && !path.includes('/autenticacion/login')) {
      window.dispatchEvent(new CustomEvent(EVENTO_SESION_INVALIDA));
      throw new ApiError('Su sesión expiró. Vuelva a iniciar sesión.', 401);
    }
    const mensaje = Array.isArray(cuerpo.message)
      ? cuerpo.message.join(' ')
      : cuerpo.message ?? 'No se pudo completar la operación.';
    throw new ApiError(mensaje, respuesta.status);
  }
  return cuerpo as T;
}

export interface MetaPagina {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface Pagina<T> {
  data: T[];
  meta: MetaPagina;
}

export interface Sesion {
  idUsuario: string;
  correo: string;
  nombres: string;
  apellidos: string;
  roles: string[];
  permisos: string[];
}

export async function descargar(path: string, nombre: string): Promise<void> {
  const respuesta = await fetch(apiUrl(path), { credentials: 'include' });
  if (!respuesta.ok) {
    if (respuesta.status === 401) {
      window.dispatchEvent(new CustomEvent(EVENTO_SESION_INVALIDA));
      throw new ApiError('Su sesión expiró. Vuelva a iniciar sesión.', 401);
    }
    const cuerpo = (await respuesta.json().catch(() => ({}))) as { message?: string | string[] };
    const mensaje = Array.isArray(cuerpo.message) ? cuerpo.message.join(' ') : cuerpo.message ?? 'No se pudo exportar.';
    throw new ApiError(mensaje, respuesta.status);
  }
  const blob = await respuesta.blob();
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = nombre;
  enlace.click();
  URL.revokeObjectURL(url);
}

export function tienePermiso(permisos: readonly string[] | undefined, codigo: string): boolean {
  return Boolean(permisos?.includes(codigo));
}

export function iniciales(nombres: string, apellidos: string): string {
  return `${nombres.charAt(0)}${apellidos.charAt(0)}`.toUpperCase();
}
