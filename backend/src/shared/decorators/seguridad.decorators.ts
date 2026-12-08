import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';
export const Publico = () => SetMetadata(IS_PUBLIC_KEY, true);

export const IS_AUTH_ONLY_KEY = 'isAuthOnly';
export const Autenticado = () => SetMetadata(IS_AUTH_ONLY_KEY, true);

export const PERMISOS_KEY = 'permisos';
export const Permisos = (...permisos: string[]) => SetMetadata(PERMISOS_KEY, permisos);

export const PERMISOS_ALGUNO_KEY = 'permisosAlguno';
export const PermisosAlguno = (...permisos: string[]) => SetMetadata(PERMISOS_ALGUNO_KEY, permisos);

export const SKIP_CSRF_KEY = 'skipCsrf';
export const OmitirCsrf = () => SetMetadata(SKIP_CSRF_KEY, true);
