-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "usuarios" (
    "id_usuario" BIGSERIAL NOT NULL,
    "nombres" VARCHAR(100) NOT NULL,
    "apellidos" VARCHAR(100) NOT NULL,
    "correo" VARCHAR(150) NOT NULL,
    "contrasena_hash" VARCHAR(255) NOT NULL,
    "estado" BOOLEAN NOT NULL DEFAULT true,
    "ultimo_acceso" TIMESTAMPTZ(6),
    "creado_en" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "usuarios_pkey" PRIMARY KEY ("id_usuario")
);

-- CreateTable
CREATE TABLE "roles" (
    "id_rol" BIGSERIAL NOT NULL,
    "nombre" VARCHAR(60) NOT NULL,
    "descripcion" TEXT,
    "estado" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "roles_pkey" PRIMARY KEY ("id_rol")
);

-- CreateTable
CREATE TABLE "permisos" (
    "id_permiso" BIGSERIAL NOT NULL,
    "nombre" VARCHAR(80) NOT NULL,
    "modulo" VARCHAR(80) NOT NULL,
    "descripcion" TEXT,

    CONSTRAINT "permisos_pkey" PRIMARY KEY ("id_permiso")
);

-- CreateTable
CREATE TABLE "usuario_roles" (
    "id_usuario" BIGINT NOT NULL,
    "id_rol" BIGINT NOT NULL,
    "asignado_en" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "usuario_roles_pkey" PRIMARY KEY ("id_usuario","id_rol")
);

-- CreateTable
CREATE TABLE "rol_permisos" (
    "id_rol" BIGINT NOT NULL,
    "id_permiso" BIGINT NOT NULL,

    CONSTRAINT "rol_permisos_pkey" PRIMARY KEY ("id_rol","id_permiso")
);

-- CreateTable
CREATE TABLE "sesiones" (
    "id_sesion" BIGSERIAL NOT NULL,
    "id_usuario" BIGINT NOT NULL,
    "token_hash" VARCHAR(128) NOT NULL,
    "expira_en" TIMESTAMPTZ(6) NOT NULL,
    "revocada_en" TIMESTAMPTZ(6),
    "ip" VARCHAR(64),
    "user_agent" VARCHAR(300),
    "creada_en" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "sesiones_pkey" PRIMARY KEY ("id_sesion")
);

-- CreateTable
CREATE TABLE "periodos_academicos" (
    "id_periodo" BIGSERIAL NOT NULL,
    "codigo" VARCHAR(20) NOT NULL,
    "nombre" VARCHAR(100) NOT NULL,
    "fecha_inicio" DATE NOT NULL,
    "fecha_fin" DATE NOT NULL,
    "estado" VARCHAR(20) NOT NULL,
    "creado_en" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "periodos_academicos_pkey" PRIMARY KEY ("id_periodo")
);

-- CreateTable
CREATE TABLE "ciclos_academicos" (
    "id_ciclo" BIGSERIAL NOT NULL,
    "nombre" VARCHAR(50) NOT NULL,
    "descripcion" TEXT,
    "estado" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "ciclos_academicos_pkey" PRIMARY KEY ("id_ciclo")
);

-- CreateTable
CREATE TABLE "asignaturas" (
    "id_asignatura" BIGSERIAL NOT NULL,
    "id_ciclo" BIGINT NOT NULL,
    "codigo" VARCHAR(30) NOT NULL,
    "nombre" VARCHAR(150) NOT NULL,
    "descripcion" TEXT,
    "horas_teoricas" DECIMAL(7,2),
    "horas_practicas" DECIMAL(7,2),
    "estado" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "asignaturas_pkey" PRIMARY KEY ("id_asignatura")
);

-- CreateTable
CREATE TABLE "tipos_dedicacion" (
    "id_tipo_dedicacion" BIGSERIAL NOT NULL,
    "nombre" VARCHAR(80) NOT NULL,
    "descripcion" TEXT,
    "estado" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "tipos_dedicacion_pkey" PRIMARY KEY ("id_tipo_dedicacion")
);

-- CreateTable
CREATE TABLE "docentes" (
    "id_docente" BIGSERIAL NOT NULL,
    "id_usuario" BIGINT,
    "id_tipo_dedicacion" BIGINT NOT NULL,
    "codigo_docente" VARCHAR(30) NOT NULL,
    "nombres" VARCHAR(100) NOT NULL,
    "apellidos" VARCHAR(100) NOT NULL,
    "correo_institucional" VARCHAR(150),
    "estado" BOOLEAN NOT NULL DEFAULT true,
    "creado_en" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "docentes_pkey" PRIMARY KEY ("id_docente")
);

-- CreateTable
CREATE TABLE "secciones" (
    "id_seccion" BIGSERIAL NOT NULL,
    "id_asignatura" BIGINT NOT NULL,
    "id_periodo" BIGINT NOT NULL,
    "codigo" VARCHAR(30) NOT NULL,
    "numero_vacantes" INTEGER,
    "estado" VARCHAR(20) NOT NULL,
    "creado_en" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "secciones_pkey" PRIMARY KEY ("id_seccion")
);

-- CreateTable
CREATE TABLE "componentes_seccion" (
    "id_componente" BIGSERIAL NOT NULL,
    "id_seccion" BIGINT NOT NULL,
    "tipo_componente" VARCHAR(20) NOT NULL,
    "horas_requeridas" DECIMAL(7,2) NOT NULL,
    "descripcion" TEXT,
    "estado" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "componentes_seccion_pkey" PRIMARY KEY ("id_componente")
);

-- CreateTable
CREATE TABLE "auditoria" (
    "id_evento" BIGSERIAL NOT NULL,
    "id_usuario" BIGINT,
    "entidad" VARCHAR(80) NOT NULL,
    "referencia_id" BIGINT NOT NULL,
    "accion" VARCHAR(30) NOT NULL,
    "detalle" JSONB,
    "fecha" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "auditoria_pkey" PRIMARY KEY ("id_evento")
);

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_correo_key" ON "usuarios"("correo");

-- CreateIndex
CREATE UNIQUE INDEX "roles_nombre_key" ON "roles"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "permisos_nombre_key" ON "permisos"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "sesiones_token_hash_key" ON "sesiones"("token_hash");

-- CreateIndex
CREATE INDEX "idx_sesiones_usuario" ON "sesiones"("id_usuario");

-- CreateIndex
CREATE UNIQUE INDEX "periodos_academicos_codigo_key" ON "periodos_academicos"("codigo");

-- CreateIndex
CREATE UNIQUE INDEX "ciclos_academicos_nombre_key" ON "ciclos_academicos"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "asignaturas_codigo_key" ON "asignaturas"("codigo");

-- CreateIndex
CREATE INDEX "idx_asignaturas_ciclo" ON "asignaturas"("id_ciclo");

-- CreateIndex
CREATE UNIQUE INDEX "tipos_dedicacion_nombre_key" ON "tipos_dedicacion"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "docentes_id_usuario_key" ON "docentes"("id_usuario");

-- CreateIndex
CREATE UNIQUE INDEX "docentes_codigo_docente_key" ON "docentes"("codigo_docente");

-- CreateIndex
CREATE UNIQUE INDEX "docentes_correo_institucional_key" ON "docentes"("correo_institucional");

-- CreateIndex
CREATE INDEX "idx_docentes_dedicacion" ON "docentes"("id_tipo_dedicacion");

-- CreateIndex
CREATE INDEX "idx_secciones_periodo" ON "secciones"("id_periodo");

-- CreateIndex
CREATE UNIQUE INDEX "uq_secciones_asignatura_periodo_codigo" ON "secciones"("id_asignatura", "id_periodo", "codigo");

-- CreateIndex
CREATE INDEX "idx_componentes_seccion" ON "componentes_seccion"("id_seccion");

-- CreateIndex
CREATE INDEX "idx_auditoria_fecha" ON "auditoria"("fecha");

-- CreateIndex
CREATE INDEX "idx_auditoria_entidad" ON "auditoria"("entidad", "referencia_id");

-- AddForeignKey
ALTER TABLE "usuario_roles" ADD CONSTRAINT "usuario_roles_id_usuario_fkey" FOREIGN KEY ("id_usuario") REFERENCES "usuarios"("id_usuario") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "usuario_roles" ADD CONSTRAINT "usuario_roles_id_rol_fkey" FOREIGN KEY ("id_rol") REFERENCES "roles"("id_rol") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rol_permisos" ADD CONSTRAINT "rol_permisos_id_rol_fkey" FOREIGN KEY ("id_rol") REFERENCES "roles"("id_rol") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rol_permisos" ADD CONSTRAINT "rol_permisos_id_permiso_fkey" FOREIGN KEY ("id_permiso") REFERENCES "permisos"("id_permiso") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sesiones" ADD CONSTRAINT "sesiones_id_usuario_fkey" FOREIGN KEY ("id_usuario") REFERENCES "usuarios"("id_usuario") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "asignaturas" ADD CONSTRAINT "asignaturas_id_ciclo_fkey" FOREIGN KEY ("id_ciclo") REFERENCES "ciclos_academicos"("id_ciclo") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "docentes" ADD CONSTRAINT "docentes_id_usuario_fkey" FOREIGN KEY ("id_usuario") REFERENCES "usuarios"("id_usuario") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "docentes" ADD CONSTRAINT "docentes_id_tipo_dedicacion_fkey" FOREIGN KEY ("id_tipo_dedicacion") REFERENCES "tipos_dedicacion"("id_tipo_dedicacion") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "secciones" ADD CONSTRAINT "secciones_id_asignatura_fkey" FOREIGN KEY ("id_asignatura") REFERENCES "asignaturas"("id_asignatura") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "secciones" ADD CONSTRAINT "secciones_id_periodo_fkey" FOREIGN KEY ("id_periodo") REFERENCES "periodos_academicos"("id_periodo") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "componentes_seccion" ADD CONSTRAINT "componentes_seccion_id_seccion_fkey" FOREIGN KEY ("id_seccion") REFERENCES "secciones"("id_seccion") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "auditoria" ADD CONSTRAINT "auditoria_id_usuario_fkey" FOREIGN KEY ("id_usuario") REFERENCES "usuarios"("id_usuario") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "periodos_academicos" ADD CONSTRAINT "ck_periodos_fechas" CHECK ("fecha_fin" >= "fecha_inicio");
ALTER TABLE "periodos_academicos" ADD CONSTRAINT "ck_periodos_estado" CHECK ("estado" IN ('PLANIFICACION', 'ACTIVO', 'CERRADO', 'INACTIVO'));
ALTER TABLE "componentes_seccion" ADD CONSTRAINT "ck_componentes_horas" CHECK ("horas_requeridas" > 0);
ALTER TABLE "componentes_seccion" ADD CONSTRAINT "ck_componentes_tipo" CHECK ("tipo_componente" IN ('TEORIA', 'PRACTICA'));
ALTER TABLE "asignaturas" ADD CONSTRAINT "ck_asignaturas_horas_teoricas" CHECK ("horas_teoricas" IS NULL OR "horas_teoricas" >= 0);
ALTER TABLE "asignaturas" ADD CONSTRAINT "ck_asignaturas_horas_practicas" CHECK ("horas_practicas" IS NULL OR "horas_practicas" >= 0);
ALTER TABLE "secciones" ADD CONSTRAINT "ck_secciones_vacantes" CHECK ("numero_vacantes" IS NULL OR "numero_vacantes" >= 0);
ALTER TABLE "secciones" ADD CONSTRAINT "ck_secciones_estado" CHECK ("estado" IN ('PLANIFICADA', 'ACTIVA', 'CERRADA', 'INACTIVA'));

