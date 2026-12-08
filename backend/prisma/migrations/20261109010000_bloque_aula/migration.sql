-- Ambiente por bloque: teoría y práctica pueden dictarse en salones distintos.
-- No implementa gestión integral de aulas (fuera del MVP); solo etiqueta del bloque.
ALTER TABLE "bloques_horarios"
  ADD COLUMN "aula" VARCHAR(60);
