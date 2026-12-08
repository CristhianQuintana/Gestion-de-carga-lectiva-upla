-- CreateTable
CREATE TABLE "fuentes_evidencia" (
    "id_fuente" BIGSERIAL NOT NULL,
    "tipo" VARCHAR(40) NOT NULL,
    "codigo" VARCHAR(100),
    "descripcion" TEXT NOT NULL,
    "ruta_archivo" TEXT,
    "registrado_por" BIGINT NOT NULL,
    "registrado_en" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "fuentes_evidencia_pkey" PRIMARY KEY ("id_fuente")
);

-- CreateTable
CREATE TABLE "demandas_academicas" (
    "id_demanda" BIGSERIAL NOT NULL,
    "id_seccion" BIGINT NOT NULL,
    "id_fuente" BIGINT,
    "cantidad_estimada" INTEGER,
    "fecha_registro" DATE NOT NULL,
    "observacion" TEXT,
    "estado" VARCHAR(30) NOT NULL,
    "registrado_por" BIGINT NOT NULL,

    CONSTRAINT "demandas_academicas_pkey" PRIMARY KEY ("id_demanda")
);

-- CreateTable
CREATE TABLE "disponibilidades_docentes" (
    "id_disponibilidad" BIGSERIAL NOT NULL,
    "id_docente" BIGINT NOT NULL,
    "id_periodo" BIGINT NOT NULL,
    "dia_semana" SMALLINT NOT NULL,
    "hora_inicio" TIME(0) NOT NULL,
    "hora_fin" TIME(0) NOT NULL,
    "fecha_inicio_vigencia" DATE NOT NULL,
    "fecha_fin_vigencia" DATE,
    "id_fuente" BIGINT,
    "estado" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "disponibilidades_docentes_pkey" PRIMARY KEY ("id_disponibilidad")
);

-- CreateTable
CREATE TABLE "requisitos_perfil" (
    "id_requisito" BIGSERIAL NOT NULL,
    "id_asignatura" BIGINT NOT NULL,
    "nombre" VARCHAR(120) NOT NULL,
    "descripcion" TEXT,
    "es_obligatorio" BOOLEAN NOT NULL,
    "estado" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "requisitos_perfil_pkey" PRIMARY KEY ("id_requisito")
);

-- CreateTable
CREATE TABLE "perfiles_docentes" (
    "id_perfil" BIGSERIAL NOT NULL,
    "id_docente" BIGINT NOT NULL,
    "id_requisito" BIGINT NOT NULL,
    "cumple" BOOLEAN NOT NULL,
    "observacion" TEXT,
    "fecha_verificacion" TIMESTAMPTZ(6) NOT NULL,
    "verificado_por" BIGINT NOT NULL,
    "vigente_hasta" DATE,

    CONSTRAINT "perfiles_docentes_pkey" PRIMARY KEY ("id_perfil")
);

-- CreateTable
CREATE TABLE "reglas_carga_lectiva" (
    "id_regla" BIGSERIAL NOT NULL,
    "id_periodo" BIGINT NOT NULL,
    "id_tipo_dedicacion" BIGINT NOT NULL,
    "horas_minimas" DECIMAL(7,2),
    "horas_maximas" DECIMAL(7,2),
    "fecha_inicio_vigencia" DATE NOT NULL,
    "fecha_fin_vigencia" DATE,
    "fuente_normativa" TEXT,
    "estado" VARCHAR(20) NOT NULL,
    "registrada_por" BIGINT NOT NULL,

    CONSTRAINT "reglas_carga_lectiva_pkey" PRIMARY KEY ("id_regla")
);

-- CreateIndex
CREATE INDEX "idx_demandas_seccion" ON "demandas_academicas"("id_seccion");

-- CreateIndex
CREATE INDEX "idx_disponibilidad_docente_periodo" ON "disponibilidades_docentes"("id_docente", "id_periodo");

-- CreateIndex
CREATE INDEX "idx_requisitos_asignatura" ON "requisitos_perfil"("id_asignatura");

-- CreateIndex
CREATE UNIQUE INDEX "uq_perfil_docente_requisito" ON "perfiles_docentes"("id_docente", "id_requisito");

-- CreateIndex
CREATE INDEX "idx_reglas_periodo_dedicacion" ON "reglas_carga_lectiva"("id_periodo", "id_tipo_dedicacion");

-- AddForeignKey
ALTER TABLE "fuentes_evidencia" ADD CONSTRAINT "fuentes_evidencia_registrado_por_fkey" FOREIGN KEY ("registrado_por") REFERENCES "usuarios"("id_usuario") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "demandas_academicas" ADD CONSTRAINT "demandas_academicas_id_seccion_fkey" FOREIGN KEY ("id_seccion") REFERENCES "secciones"("id_seccion") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "demandas_academicas" ADD CONSTRAINT "demandas_academicas_id_fuente_fkey" FOREIGN KEY ("id_fuente") REFERENCES "fuentes_evidencia"("id_fuente") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "demandas_academicas" ADD CONSTRAINT "demandas_academicas_registrado_por_fkey" FOREIGN KEY ("registrado_por") REFERENCES "usuarios"("id_usuario") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "disponibilidades_docentes" ADD CONSTRAINT "disponibilidades_docentes_id_docente_fkey" FOREIGN KEY ("id_docente") REFERENCES "docentes"("id_docente") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "disponibilidades_docentes" ADD CONSTRAINT "disponibilidades_docentes_id_periodo_fkey" FOREIGN KEY ("id_periodo") REFERENCES "periodos_academicos"("id_periodo") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "disponibilidades_docentes" ADD CONSTRAINT "disponibilidades_docentes_id_fuente_fkey" FOREIGN KEY ("id_fuente") REFERENCES "fuentes_evidencia"("id_fuente") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "requisitos_perfil" ADD CONSTRAINT "requisitos_perfil_id_asignatura_fkey" FOREIGN KEY ("id_asignatura") REFERENCES "asignaturas"("id_asignatura") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "perfiles_docentes" ADD CONSTRAINT "perfiles_docentes_id_docente_fkey" FOREIGN KEY ("id_docente") REFERENCES "docentes"("id_docente") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "perfiles_docentes" ADD CONSTRAINT "perfiles_docentes_id_requisito_fkey" FOREIGN KEY ("id_requisito") REFERENCES "requisitos_perfil"("id_requisito") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "perfiles_docentes" ADD CONSTRAINT "perfiles_docentes_verificado_por_fkey" FOREIGN KEY ("verificado_por") REFERENCES "usuarios"("id_usuario") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reglas_carga_lectiva" ADD CONSTRAINT "reglas_carga_lectiva_id_periodo_fkey" FOREIGN KEY ("id_periodo") REFERENCES "periodos_academicos"("id_periodo") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reglas_carga_lectiva" ADD CONSTRAINT "reglas_carga_lectiva_id_tipo_dedicacion_fkey" FOREIGN KEY ("id_tipo_dedicacion") REFERENCES "tipos_dedicacion"("id_tipo_dedicacion") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reglas_carga_lectiva" ADD CONSTRAINT "reglas_carga_lectiva_registrada_por_fkey" FOREIGN KEY ("registrada_por") REFERENCES "usuarios"("id_usuario") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "fuentes_evidencia" ADD CONSTRAINT "ck_fuente_tipo" CHECK ("tipo" IN ('DEMANDA', 'DISPONIBILIDAD', 'PERFIL', 'NORMATIVA'));
ALTER TABLE "demandas_academicas" ADD CONSTRAINT "ck_demanda_estado" CHECK ("estado" IN ('DOCUMENTADA', 'NO_SUSTENTADA', 'INACTIVA'));
ALTER TABLE "disponibilidades_docentes" ADD CONSTRAINT "ck_disponibilidad_dia" CHECK ("dia_semana" BETWEEN 1 AND 7);
ALTER TABLE "disponibilidades_docentes" ADD CONSTRAINT "ck_disponibilidad_horas" CHECK ("hora_fin" > "hora_inicio");
ALTER TABLE "reglas_carga_lectiva" ADD CONSTRAINT "ck_regla_estado" CHECK ("estado" IN ('PENDIENTE', 'VIGENTE', 'INACTIVA'));
ALTER TABLE "reglas_carga_lectiva" ADD CONSTRAINT "ck_regla_vigente" CHECK (
    "estado" <> 'VIGENTE'
    OR (
        "fuente_normativa" IS NOT NULL
        AND length(btrim("fuente_normativa")) > 0
        AND "horas_minimas" IS NOT NULL
        AND "horas_maximas" IS NOT NULL
        AND "horas_maximas" >= "horas_minimas"
        AND "horas_minimas" >= 0
    )
);
