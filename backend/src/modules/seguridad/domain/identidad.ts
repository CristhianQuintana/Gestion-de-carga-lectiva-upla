export interface IdentidadAutenticada {
  idUsuario: bigint;
  idSesion: bigint;
  correo: string;
  nombres: string;
  apellidos: string;
  roles: string[];
  permisos: string[];
}

export const COOKIE_SESION = 'upla_session';
export const COOKIE_CSRF = 'upla_csrf';
