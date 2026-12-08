-- CreateTable
CREATE TABLE "propuestas_carga" (
    "id_propuesta" BIGSERIAL NOT NULL,
    "id_periodo" BIGINT NOT NULL,
    "codigo" VARCHAR(40) NOT NULL,
    "titulo" VARCHAR(160) NOT NULL,
    "creada_por" BIGINT NOT NULL,
    "creada_en" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "propuestas_carga_pkey" PRIMARY KEY ("id_propuesta")
);

-- CreateTable
CREATE TABLE "versiones_propuesta" (
    "id_version" BIGSERIAL NOT NULL,
    "id_propuesta" BIGINT NOT NULL,
    "numero" SMALLINT NOT NULL,
    "estado" VARCHAR(20) NOT NULL,
    "responsable_id" BIGINT NOT NULL,
    "creada_en" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "enviada_en" TIMESTAMPTZ(6),
    "enviada_por" BIGINT,
    "instantanea" JSONB NOT NULL,

    CONSTRAINT "versiones_propuesta_pkey" PRIMARY KEY ("id_version")
);

-- CreateTable
CREATE TABLE "revisiones_propuesta" (
    "id_revision" BIGSERIAL NOT NULL,
    "id_version" BIGINT NOT NULL,
    "dictamen" VARCHAR(20) NOT NULL,
    "comentario" TEXT NOT NULL,
    "revisado_por" BIGINT NOT NULL,
    "revisado_en" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "revisiones_propuesta_pkey" PRIMARY KEY ("id_revision")
);

-- CreateTable
CREATE TABLE "observaciones_propuesta" (
    "id_observacion" BIGSERIAL NOT NULL,
    "id_revision" BIGINT NOT NULL,
    "orden" SMALLINT NOT NULL,
    "texto" TEXT NOT NULL,

    CONSTRAINT "observaciones_propuesta_pkey" PRIMARY KEY ("id_observacion")
);

-- CreateTable
CREATE TABLE "decisiones_propuesta" (
    "id_decision" BIGSERIAL NOT NULL,
    "id_version" BIGINT NOT NULL,
    "resultado" VARCHAR(20) NOT NULL,
    "motivo" TEXT NOT NULL,
    "decidido_por" BIGINT NOT NULL,
    "decidido_en" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "decisiones_propuesta_pkey" PRIMARY KEY ("id_decision")
);

-- CreateTable
CREATE TABLE "registros_evaluacion" (
    "id_registro" BIGSERIAL NOT NULL,
    "fase" VARCHAR(20) NOT NULL,
    "codigo_indicador" VARCHAR(80) NOT NULL,
    "numerador" DECIMAL(12,2) NOT NULL,
    "denominador" DECIMAL(12,2) NOT NULL,
    "valor" DECIMAL(12,4),
    "motivo_na" TEXT,
    "id_periodo" BIGINT NOT NULL,
    "capturado_por" BIGINT NOT NULL,
    "capturado_en" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "registros_evaluacion_pkey" PRIMARY KEY ("id_registro")
);

-- CreateIndex
CREATE UNIQUE INDEX "propuestas_carga_codigo_key" ON "propuestas_carga"("codigo");

-- CreateIndex
CREATE INDEX "idx_propuestas_periodo" ON "propuestas_carga"("id_periodo");

-- CreateIndex
CREATE INDEX "idx_versiones_estado" ON "versiones_propuesta"("estado");

-- CreateIndex
CREATE UNIQUE INDEX "uq_version_propuesta_numero" ON "versiones_propuesta"("id_propuesta", "numero");

-- CreateIndex
CREATE UNIQUE INDEX "revisiones_propuesta_id_version_key" ON "revisiones_propuesta"("id_version");

-- CreateIndex
CREATE INDEX "idx_observaciones_revision" ON "observaciones_propuesta"("id_revision");

-- CreateIndex
CREATE UNIQUE INDEX "decisiones_propuesta_id_version_key" ON "decisiones_propuesta"("id_version");

-- CreateIndex
CREATE INDEX "idx_evaluacion_fase_periodo" ON "registros_evaluacion"("fase", "id_periodo");

-- AddForeignKey
ALTER TABLE "propuestas_carga" ADD CONSTRAINT "propuestas_carga_id_periodo_fkey" FOREIGN KEY ("id_periodo") REFERENCES "periodos_academicos"("id_periodo") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "propuestas_carga" ADD CONSTRAINT "propuestas_carga_creada_por_fkey" FOREIGN KEY ("creada_por") REFERENCES "usuarios"("id_usuario") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "versiones_propuesta" ADD CONSTRAINT "versiones_propuesta_id_propuesta_fkey" FOREIGN KEY ("id_propuesta") REFERENCES "propuestas_carga"("id_propuesta") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "versiones_propuesta" ADD CONSTRAINT "versiones_propuesta_responsable_id_fkey" FOREIGN KEY ("responsable_id") REFERENCES "usuarios"("id_usuario") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "versiones_propuesta" ADD CONSTRAINT "versiones_propuesta_enviada_por_fkey" FOREIGN KEY ("enviada_por") REFERENCES "usuarios"("id_usuario") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "revisiones_propuesta" ADD CONSTRAINT "revisiones_propuesta_id_version_fkey" FOREIGN KEY ("id_version") REFERENCES "versiones_propuesta"("id_version") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "revisiones_propuesta" ADD CONSTRAINT "revisiones_propuesta_revisado_por_fkey" FOREIGN KEY ("revisado_por") REFERENCES "usuarios"("id_usuario") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "observaciones_propuesta" ADD CONSTRAINT "observaciones_propuesta_id_revision_fkey" FOREIGN KEY ("id_revision") REFERENCES "revisiones_propuesta"("id_revision") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "decisiones_propuesta" ADD CONSTRAINT "decisiones_propuesta_id_version_fkey" FOREIGN KEY ("id_version") REFERENCES "versiones_propuesta"("id_version") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "decisiones_propuesta" ADD CONSTRAINT "decisiones_propuesta_decidido_por_fkey" FOREIGN KEY ("decidido_por") REFERENCES "usuarios"("id_usuario") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "registros_evaluacion" ADD CONSTRAINT "registros_evaluacion_id_periodo_fkey" FOREIGN KEY ("id_periodo") REFERENCES "periodos_academicos"("id_periodo") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "registros_evaluacion" ADD CONSTRAINT "registros_evaluacion_capturado_por_fkey" FOREIGN KEY ("capturado_por") REFERENCES "usuarios"("id_usuario") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "versiones_propuesta" ADD CONSTRAINT "ck_version_estado" CHECK ("estado" IN ('BORRADOR', 'EN_REVISION', 'OBSERVADA', 'REVISADA', 'APROBADA', 'RECHAZADA'));
ALTER TABLE "versiones_propuesta" ADD CONSTRAINT "ck_version_numero" CHECK ("numero" > 0);
ALTER TABLE "revisiones_propuesta" ADD CONSTRAINT "ck_revision_dictamen" CHECK ("dictamen" IN ('CONFORME', 'OBSERVADA'));
ALTER TABLE "observaciones_propuesta" ADD CONSTRAINT "ck_observacion_orden" CHECK ("orden" > 0);
ALTER TABLE "decisiones_propuesta" ADD CONSTRAINT "ck_decision_resultado" CHECK ("resultado" IN ('APROBADA', 'RECHAZADA'));
ALTER TABLE "registros_evaluacion" ADD CONSTRAINT "ck_evaluacion_fase" CHECK ("fase" IN ('PRETEST', 'POSTEST'));
ALTER TABLE "registros_evaluacion" ADD CONSTRAINT "ck_evaluacion_conteos" CHECK ("numerador" >= 0 AND "denominador" >= 0);
