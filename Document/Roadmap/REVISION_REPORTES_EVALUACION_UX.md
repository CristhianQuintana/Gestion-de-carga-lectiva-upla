# Revisión de Reportes y Evaluación (ajuste UI/UX)

Fecha: 2026-12-08

## Reportes

**Objetivo actual:** mostrar cobertura y carga docente a partir de la **instantánea congelada** de una versión de propuesta (no de asignaciones en vivo).

**Componentes visibles:** selector de versión; KPIs (requeridas, cubiertas, asignadas, sin cobertura); tablas de cobertura y carga; exportación CSV/PDF si el rol tiene `reportes:exportar`.

**Endpoints:** `GET /api/v1/propuestas`, `GET /api/v1/reportes/cobertura`, `GET /api/v1/reportes/carga-docente`, `GET /api/v1/reportes/exportar`.

**Reglas:** los totales leen solo la versión elegida; no se mezclan versiones. No se inventaron métricas nuevas.

**Ajustes hechos:** mensajes vacíos claros cuando no hay versiones o la versión no tiene asignaciones.

**Pendiente opcional:** filtro por docente en el resumen de carga (la tabla ya es por docente; se puede filtrar en cliente con autocomplete si la institución lo pide).

## Evaluación

**Objetivo actual:** indicadores observables del periodo (cobertura de horas, secciones cubiertas, disponibilidad documentada, decisiones aprobadas), con capturas **PRETEST** y **POSTEST** separadas. Denominador 0 → N/A con motivo.

**Componentes:** selector de periodo; tablas operativa / pretest / postest; botones capturar y exportar evidencia.

**Endpoints:** `GET /api/v1/evaluacion/indicadores`, `POST /api/v1/evaluacion/capturas`, `GET /api/v1/evaluacion/evidencia`.

**Permisos:** `evaluacion:leer`, `evaluacion:capturar`, exportación con `reportes:exportar`.

**Ajustes hechos:** periodo vía hook dinámico (ACTIVO por defecto); se retiró texto de nota operativa redundante en pantalla.

**No se introdujeron** criterios de evaluación docente distintos a los indicadores ya definidos.
