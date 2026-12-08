-- CreateTable
CREATE TABLE "asignaciones_carga" (
    "id_asignacion" BIGSERIAL NOT NULL,
    "id_periodo" BIGINT NOT NULL,
    "id_seccion" BIGINT NOT NULL,
    "id_componente" BIGINT NOT NULL,
    "id_docente" BIGINT NOT NULL,
    "horas_asignadas" DECIMAL(7,2) NOT NULL,
    "observacion" TEXT,
    "estado" VARCHAR(20) NOT NULL,
    "creada_por" BIGINT NOT NULL,
    "creada_en" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "asignaciones_carga_pkey" PRIMARY KEY ("id_asignacion")
);

-- CreateTable
CREATE TABLE "bloques_horarios" (
    "id_bloque" BIGSERIAL NOT NULL,
    "id_asignacion" BIGINT NOT NULL,
    "dia_semana" SMALLINT NOT NULL,
    "hora_inicio" TIME(0) NOT NULL,
    "hora_fin" TIME(0) NOT NULL,

    CONSTRAINT "bloques_horarios_pkey" PRIMARY KEY ("id_bloque")
);

-- CreateTable
CREATE TABLE "excepciones_asignacion" (
    "id_excepcion" BIGSERIAL NOT NULL,
    "id_asignacion" BIGINT NOT NULL,
    "tipo" VARCHAR(50) NOT NULL,
    "motivo" TEXT NOT NULL,
    "autorizado_por" BIGINT NOT NULL,
    "autorizado_en" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "estado" VARCHAR(20) NOT NULL,

    CONSTRAINT "excepciones_asignacion_pkey" PRIMARY KEY ("id_excepcion")
);

-- CreateTable
CREATE TABLE "validaciones_asignacion" (
    "id_validacion" BIGSERIAL NOT NULL,
    "id_asignacion" BIGINT NOT NULL,
    "nivel" VARCHAR(20) NOT NULL,
    "codigo" VARCHAR(40) NOT NULL,
    "mensaje" TEXT NOT NULL,
    "registrada_en" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "validaciones_asignacion_pkey" PRIMARY KEY ("id_validacion")
);

-- CreateIndex
CREATE INDEX "idx_asignaciones_periodo_docente" ON "asignaciones_carga"("id_periodo", "id_docente");

-- CreateIndex
CREATE INDEX "idx_asignaciones_componente" ON "asignaciones_carga"("id_componente");

-- CreateIndex
CREATE UNIQUE INDEX "uq_asignacion_componente_docente_activa" ON "asignaciones_carga"("id_componente", "id_docente") WHERE "estado" = 'ACTIVA';

-- CreateIndex
CREATE INDEX "idx_bloques_asignacion" ON "bloques_horarios"("id_asignacion");

-- CreateIndex
CREATE INDEX "idx_excepciones_asignacion" ON "excepciones_asignacion"("id_asignacion");

-- CreateIndex
CREATE INDEX "idx_validaciones_asignacion" ON "validaciones_asignacion"("id_asignacion");

-- AddForeignKey
ALTER TABLE "asignaciones_carga" ADD CONSTRAINT "asignaciones_carga_id_periodo_fkey" FOREIGN KEY ("id_periodo") REFERENCES "periodos_academicos"("id_periodo") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "asignaciones_carga" ADD CONSTRAINT "asignaciones_carga_id_seccion_fkey" FOREIGN KEY ("id_seccion") REFERENCES "secciones"("id_seccion") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "asignaciones_carga" ADD CONSTRAINT "asignaciones_carga_id_componente_fkey" FOREIGN KEY ("id_componente") REFERENCES "componentes_seccion"("id_componente") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "asignaciones_carga" ADD CONSTRAINT "asignaciones_carga_id_docente_fkey" FOREIGN KEY ("id_docente") REFERENCES "docentes"("id_docente") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "asignaciones_carga" ADD CONSTRAINT "asignaciones_carga_creada_por_fkey" FOREIGN KEY ("creada_por") REFERENCES "usuarios"("id_usuario") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bloques_horarios" ADD CONSTRAINT "bloques_horarios_id_asignacion_fkey" FOREIGN KEY ("id_asignacion") REFERENCES "asignaciones_carga"("id_asignacion") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "excepciones_asignacion" ADD CONSTRAINT "excepciones_asignacion_id_asignacion_fkey" FOREIGN KEY ("id_asignacion") REFERENCES "asignaciones_carga"("id_asignacion") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "excepciones_asignacion" ADD CONSTRAINT "excepciones_asignacion_autorizado_por_fkey" FOREIGN KEY ("autorizado_por") REFERENCES "usuarios"("id_usuario") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "validaciones_asignacion" ADD CONSTRAINT "validaciones_asignacion_id_asignacion_fkey" FOREIGN KEY ("id_asignacion") REFERENCES "asignaciones_carga"("id_asignacion") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "asignaciones_carga" ADD CONSTRAINT "ck_asignacion_estado" CHECK ("estado" IN ('ACTIVA', 'INACTIVA'));
ALTER TABLE "asignaciones_carga" ADD CONSTRAINT "ck_asignacion_horas" CHECK ("horas_asignadas" > 0);
ALTER TABLE "bloques_horarios" ADD CONSTRAINT "ck_bloque_dia" CHECK ("dia_semana" BETWEEN 1 AND 7);
ALTER TABLE "bloques_horarios" ADD CONSTRAINT "ck_bloque_horas" CHECK ("hora_fin" > "hora_inicio");
ALTER TABLE "excepciones_asignacion" ADD CONSTRAINT "ck_excepcion_estado" CHECK ("estado" IN ('AUTORIZADA'));
ALTER TABLE "excepciones_asignacion" ADD CONSTRAINT "ck_excepcion_tipo" CHECK ("tipo" IN ('SOLAPAMIENTO', 'DISPONIBILIDAD', 'PERFIL', 'RANGO', 'COBERTURA'));
ALTER TABLE "validaciones_asignacion" ADD CONSTRAINT "ck_validacion_nivel" CHECK ("nivel" IN ('BLOQUEO', 'ADVERTENCIA', 'PENDIENTE'));
