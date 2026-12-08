-- Cierre funcional MVP: grupo de componente, evidencia de perfil, expediente de evaluación.

ALTER TABLE "componentes_seccion"
  ADD COLUMN IF NOT EXISTS "grupo" VARCHAR(30) NOT NULL DEFAULT 'UNICO';

ALTER TABLE "perfiles_docentes"
  ADD COLUMN IF NOT EXISTS "evidencia_ruta" TEXT,
  ADD COLUMN IF NOT EXISTS "id_fuente" BIGINT;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'perfiles_docentes_id_fuente_fkey'
  ) THEN
    ALTER TABLE "perfiles_docentes"
      ADD CONSTRAINT "perfiles_docentes_id_fuente_fkey"
      FOREIGN KEY ("id_fuente") REFERENCES "fuentes_evidencia"("id_fuente")
      ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END $$;

ALTER TABLE "registros_evaluacion"
  ADD COLUMN IF NOT EXISTS "familia" VARCHAR(20) NOT NULL DEFAULT 'GL',
  ADD COLUMN IF NOT EXISTS "codigo_expediente" VARCHAR(60),
  ADD COLUMN IF NOT EXISTS "protocolo_ref" VARCHAR(200);

CREATE INDEX IF NOT EXISTS "idx_evaluacion_expediente"
  ON "registros_evaluacion"("codigo_expediente", "fase");
