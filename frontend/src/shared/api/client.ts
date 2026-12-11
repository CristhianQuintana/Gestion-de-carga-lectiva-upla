export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

const CSRF_STORAGE = 'upla_csrf_token';
const SESSION_STORAGE = 'upla_session_token';

function leerCookie(nombre: string): string | null {
  const encontrada = document.cookie
    .split('; ')
    .find((item) => item.startsWith(`${nombre}=`));
  if (!encontrada) {
    return null;
  }
  return decodeURIComponent(encontrada.slice(nombre.length + 1));
}

/** Tokens para SPA cross-site (cookies de terceros suelen bloquearse entre subdominios onrender.com). */
export function guardarTokens(sesion: { csrfToken?: string; sessionToken?: string } | null | undefined): void {
  if (sesion?.csrfToken) {
    sessionStorage.setItem(CSRF_STORAGE, sesion.csrfToken);
  }
  if (sesion?.sessionToken) {
    sessionStorage.setItem(SESSION_STORAGE, sesion.sessionToken);
  }
}

export function limpiarTokens(): void {
  sessionStorage.removeItem(CSRF_STORAGE);
  sessionStorage.removeItem(SESSION_STORAGE);
}

function leerCsrf(): string | null {
  return sessionStorage.getItem(CSRF_STORAGE) ?? leerCookie('upla_csrf');
}

function leerSessionToken(): string | null {
  return sessionStorage.getItem(SESSION_STORAGE);
}

export function tieneSesionLocal(): boolean {
  return Boolean(leerSessionToken());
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

function esSondaSesion(path: string): boolean {
  return path.includes('/autenticacion/sesion') || path.includes('/autenticacion/login');
}

function encabezadosAuth(init: RequestInit = {}): Headers {
  const headers = new Headers(init.headers);
  const esFormData = typeof FormData !== 'undefined' && init.body instanceof FormData;
  if (init.body && !headers.has('Content-Type') && !esFormData) {
    headers.set('Content-Type', 'application/json');
  }
  const sessionToken = leerSessionToken();
  if (sessionToken && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${sessionToken}`);
  }
  const metodo = (init.method ?? 'GET').toUpperCase();
  if (metodo !== 'GET' && metodo !== 'HEAD') {
    const csrf = leerCsrf();
    if (csrf) {
      headers.set('X-CSRF-Token', csrf);
    }
  }
  return headers;
}

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const respuesta = await fetch(apiUrl(path), {
    ...init,
    headers: encabezadosAuth(init),
    credentials: 'include',
  });
  if (respuesta.status === 204) {
    return undefined as T;
  }
  const cuerpo = (await respuesta.json().catch(() => ({}))) as {
    message?: string | string[];
    csrfToken?: string;
    sessionToken?: string;
  };
  if (!respuesta.ok) {
    if (respuesta.status === 401 && !esSondaSesion(path)) {
      limpiarTokens();
      window.dispatchEvent(new CustomEvent(EVENTO_SESION_INVALIDA));
      throw new ApiError('Su sesión expiró. Vuelva a iniciar sesión.', 401);
    }
    const mensaje = Array.isArray(cuerpo.message)
      ? cuerpo.message.join(' ')
      : cuerpo.message ?? 'No se pudo completar la operación.';
    throw new ApiError(mensaje, respuesta.status);
  }
  guardarTokens(cuerpo);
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
  csrfToken?: string;
  sessionToken?: string;
}

export async function descargar(path: string, nombre: string): Promise<void> {
  const respuesta = await fetch(apiUrl(path), {
    credentials: 'include',
    headers: encabezadosAuth(),
  });
  if (!respuesta.ok) {
    if (respuesta.status === 401) {
      limpiarTokens();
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

export function generarContrasenaTemporal(): string {
  const grupos = ['ABCDEFGHJKLMNPQRSTUVWXYZ', 'abcdefghijkmnpqrstuvwxyz', '23456789'];
  const todos = grupos.join('');
  const azar = new Uint32Array(12);
  crypto.getRandomValues(azar);
  const caracteres = Array.from(azar, (valor, indice) => {
    const fuente = indice < grupos.length ? grupos[indice] : todos;
    return fuente[valor % fuente.length];
  });
  return `Upla-${caracteres.join('')}`;
}
