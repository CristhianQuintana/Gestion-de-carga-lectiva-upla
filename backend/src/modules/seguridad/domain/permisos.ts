export const ROLES = [
  'ADMINISTRADOR',
  'OPERADOR',
  'REVISOR',
  'APROBADOR',
  'DOCENTE',
  'AUDITOR',
] as const;

export type CodigoRol = (typeof ROLES)[number];

export const PERMISOS = {
  USUARIOS_LEER: 'usuarios:leer',
  USUARIOS_CREAR: 'usuarios:crear',
  USUARIOS_EDITAR: 'usuarios:editar',
  USUARIOS_ESTADO: 'usuarios:cambiar-estado',
  ROLES_LEER: 'roles:leer',
  PERIODOS_LEER: 'periodos:leer',
  PERIODOS_CREAR: 'periodos:crear',
  PERIODOS_EDITAR: 'periodos:editar',
  CICLOS_LEER: 'ciclos:leer',
  CICLOS_CREAR: 'ciclos:crear',
  CICLOS_EDITAR: 'ciclos:editar',
  ASIGNATURAS_LEER: 'asignaturas:leer',
  ASIGNATURAS_CREAR: 'asignaturas:crear',
  ASIGNATURAS_EDITAR: 'asignaturas:editar',
  DOCENTES_LEER: 'docentes:leer',
  DOCENTES_CREAR: 'docentes:crear',
  DOCENTES_EDITAR: 'docentes:editar',
  SECCIONES_LEER: 'secciones:leer',
  SECCIONES_CREAR: 'secciones:crear',
  SECCIONES_EDITAR: 'secciones:editar',
  COMPONENTES_LEER: 'componentes:leer',
  COMPONENTES_CREAR: 'componentes:crear',
  COMPONENTES_EDITAR: 'componentes:editar',
  DEDICACIONES_LEER: 'dedicaciones:leer',
  AUDITORIA_LEER: 'auditoria:leer',
  PANEL_VER: 'panel:ver',
  DEMANDAS_LEER: 'demandas:leer',
  DEMANDAS_CREAR: 'demandas:crear',
  DEMANDAS_EDITAR: 'demandas:editar',
  DISPONIBILIDADES_LEER: 'disponibilidades:leer',
  DISPONIBILIDADES_CREAR: 'disponibilidades:crear',
  DISPONIBILIDADES_EDITAR: 'disponibilidades:editar',
  DISPONIBILIDADES_PROPIA: 'disponibilidades:propia',
  PERFILES_LEER: 'perfiles:leer',
  PERFILES_CREAR: 'perfiles:crear',
  PERFILES_EDITAR: 'perfiles:editar',
  REGLAS_LEER: 'reglas:leer',
  REGLAS_CREAR: 'reglas:crear',
  REGLAS_EDITAR: 'reglas:editar',
  FUENTES_LEER: 'fuentes:leer',
  FUENTES_CREAR: 'fuentes:crear',
  ASIGNACIONES_LEER: 'asignaciones:leer',
  ASIGNACIONES_CREAR: 'asignaciones:crear',
  ASIGNACIONES_EDITAR: 'asignaciones:editar',
  ASIGNACIONES_PROPIA: 'asignaciones:propia',
  ASIGNACIONES_EXCEPTUAR: 'asignaciones:exceptuar',
  PROPUESTAS_LEER: 'propuestas:leer',
  PROPUESTAS_CREAR: 'propuestas:crear',
  PROPUESTAS_ENVIAR: 'propuestas:enviar',
  REVISIONES_REGISTRAR: 'revisiones:registrar',
  DECISIONES_REGISTRAR: 'decisiones:registrar',
  REPORTES_LEER: 'reportes:leer',
  REPORTES_EXPORTAR: 'reportes:exportar',
  EVALUACION_LEER: 'evaluacion:leer',
  EVALUACION_CAPTURAR: 'evaluacion:capturar',
} as const;

export type CodigoPermiso = (typeof PERMISOS)[keyof typeof PERMISOS];

const LECTURA_CATALOGOS: CodigoPermiso[] = [
  PERMISOS.PANEL_VER,
  PERMISOS.PERIODOS_LEER,
  PERMISOS.CICLOS_LEER,
  PERMISOS.ASIGNATURAS_LEER,
  PERMISOS.DOCENTES_LEER,
  PERMISOS.SECCIONES_LEER,
  PERMISOS.COMPONENTES_LEER,
  PERMISOS.DEDICACIONES_LEER,
  PERMISOS.ROLES_LEER,
];

const ESCRITURA_CATALOGOS: CodigoPermiso[] = [
  PERMISOS.PERIODOS_CREAR,
  PERMISOS.PERIODOS_EDITAR,
  PERMISOS.CICLOS_CREAR,
  PERMISOS.CICLOS_EDITAR,
  PERMISOS.ASIGNATURAS_CREAR,
  PERMISOS.ASIGNATURAS_EDITAR,
  PERMISOS.DOCENTES_CREAR,
  PERMISOS.DOCENTES_EDITAR,
  PERMISOS.SECCIONES_CREAR,
  PERMISOS.SECCIONES_EDITAR,
  PERMISOS.COMPONENTES_CREAR,
  PERMISOS.COMPONENTES_EDITAR,
];

const GESTION_USUARIOS: CodigoPermiso[] = [
  PERMISOS.USUARIOS_LEER,
  PERMISOS.USUARIOS_CREAR,
  PERMISOS.USUARIOS_EDITAR,
  PERMISOS.USUARIOS_ESTADO,
];

const LECTURA_PLANIFICACION: CodigoPermiso[] = [
  PERMISOS.DEMANDAS_LEER,
  PERMISOS.DISPONIBILIDADES_LEER,
  PERMISOS.PERFILES_LEER,
  PERMISOS.REGLAS_LEER,
  PERMISOS.FUENTES_LEER,
];

const LECTURA_ASIGNACION: CodigoPermiso[] = [PERMISOS.ASIGNACIONES_LEER];

const ESCRITURA_ASIGNACION: CodigoPermiso[] = [
  PERMISOS.ASIGNACIONES_CREAR,
  PERMISOS.ASIGNACIONES_EDITAR,
];

const ESCRITURA_PLANIFICACION: CodigoPermiso[] = [
  PERMISOS.DEMANDAS_CREAR,
  PERMISOS.DEMANDAS_EDITAR,
  PERMISOS.DISPONIBILIDADES_CREAR,
  PERMISOS.DISPONIBILIDADES_EDITAR,
  PERMISOS.PERFILES_CREAR,
  PERMISOS.PERFILES_EDITAR,
  PERMISOS.REGLAS_CREAR,
  PERMISOS.REGLAS_EDITAR,
  PERMISOS.FUENTES_CREAR,
];

export const PERMISOS_POR_ROL: Record<CodigoRol, CodigoPermiso[]> = {
  ADMINISTRADOR: [
    ...LECTURA_CATALOGOS,
    ...ESCRITURA_CATALOGOS,
    ...GESTION_USUARIOS,
    ...LECTURA_PLANIFICACION,
    ...ESCRITURA_PLANIFICACION,
    ...LECTURA_ASIGNACION,
    PERMISOS.PROPUESTAS_LEER,
    PERMISOS.REPORTES_LEER,
    PERMISOS.EVALUACION_LEER,
    PERMISOS.AUDITORIA_LEER,
  ],
  OPERADOR: [
    ...LECTURA_CATALOGOS,
    ...ESCRITURA_CATALOGOS,
    ...LECTURA_PLANIFICACION,
    ...ESCRITURA_PLANIFICACION,
    ...LECTURA_ASIGNACION,
    ...ESCRITURA_ASIGNACION,
    PERMISOS.PROPUESTAS_LEER,
    PERMISOS.PROPUESTAS_CREAR,
    PERMISOS.PROPUESTAS_ENVIAR,
    PERMISOS.REPORTES_LEER,
    PERMISOS.REPORTES_EXPORTAR,
    PERMISOS.EVALUACION_LEER,
    PERMISOS.EVALUACION_CAPTURAR,
  ],
  REVISOR: [
    ...LECTURA_CATALOGOS,
    ...LECTURA_PLANIFICACION,
    ...LECTURA_ASIGNACION,
    PERMISOS.PROPUESTAS_LEER,
    PERMISOS.REVISIONES_REGISTRAR,
    PERMISOS.REPORTES_LEER,
    PERMISOS.EVALUACION_LEER,
  ],
  APROBADOR: [
    ...LECTURA_CATALOGOS,
    ...LECTURA_PLANIFICACION,
    ...LECTURA_ASIGNACION,
    PERMISOS.ASIGNACIONES_CREAR,
    PERMISOS.ASIGNACIONES_EXCEPTUAR,
    PERMISOS.PROPUESTAS_LEER,
    PERMISOS.DECISIONES_REGISTRAR,
    PERMISOS.REPORTES_LEER,
    PERMISOS.REPORTES_EXPORTAR,
    PERMISOS.EVALUACION_LEER,
  ],
  DOCENTE: [
    PERMISOS.PANEL_VER,
    PERMISOS.DISPONIBILIDADES_PROPIA,
    PERMISOS.ASIGNACIONES_PROPIA,
  ],
  AUDITOR: [
    ...LECTURA_CATALOGOS,
    ...LECTURA_PLANIFICACION,
    ...LECTURA_ASIGNACION,
    PERMISOS.PROPUESTAS_LEER,
    PERMISOS.REPORTES_LEER,
    PERMISOS.REPORTES_EXPORTAR,
    PERMISOS.EVALUACION_LEER,
    PERMISOS.AUDITORIA_LEER,
  ],
};

export const DESCRIPCION_ROL: Record<CodigoRol, string> = {
  ADMINISTRADOR:
    'Gestiona usuarios, roles y parámetros. No aprueba propuestas académicas.',
  OPERADOR: 'Administra catálogos, asignaciones y el envío de propuestas. No aprueba.',
  REVISOR: 'Dictamina la versión enviada. No aprueba ni rechaza.',
  APROBADOR: 'Aprueba o rechaza solo una versión con revisión conforme. No arma la propuesta.',
  DOCENTE:
    'Consulta su horario, su disponibilidad y sus asignaciones. No ve catálogos institucionales ni la carga de otros docentes.',
  AUDITOR: 'Consulta catálogos y trazabilidad. No modifica datos operativos.',
};

export function tienePermiso(
  permisos: readonly string[],
  requerido: string,
): boolean {
  return permisos.includes(requerido);
}

export function tieneTodos(
  permisos: readonly string[],
  requeridos: readonly string[],
): boolean {
  return requeridos.every((permiso) => permisos.includes(permiso));
}
