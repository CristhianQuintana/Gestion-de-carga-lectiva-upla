# Cierre funcional MVP (sin despliegue/HTTPS)

Fecha: 2026-11-08  
Alcance: completar pendientes RF/RN/indicadores dejando **solo despliegue e HTTPS** fuera.

## Pendientes cerrados

| Ítem | Solución |
|------|----------|
| RF-003 Editar usuarios | UI completa: editar datos/roles + cambiar contraseña + activar/desactivar |
| RF-013 Evidencia de perfil | Upload multipart a `POST /api/v1/fuentes/archivo` y vínculo en verificación de perfil |
| RF-020 Excepciones | UI en asignación con tipo + motivo (≥10) si el actor tiene `asignaciones:exceptuar` |
| GL-1…GL-8 | Calculados en `EvaluacionService` desde datos transaccionales |
| SI-1 | Calculado (módulos con datos / 7) |
| SI-2…SI-6 | N/A por defecto; capturables solo con protocolo externo (no se inventan %) |
| RN-12 Expediente | `codigoExpediente` obligatorio al capturar pretest/postest |
| Diccionario `grupo` | Campo en componentes de sección (default `UNICO`) |

## Fuera de este cierre (explícito)

- HTTPS / despliegue productivo
- Disponibilidad 99%, backup diario operativo, pruebas de carga piloto formales
- Aprobaciones institucionales §13.1 (topes oficiales, formato de firma, etc.): el sistema **no inventa** normas; ya permite rangos con fuente cuando UPLA las provea

## Migración

`backend/prisma/migrations/20261109120000_cierre_mvp_pendientes`
