# Informe de Sprint 4 — Propuestas, revisión, aprobación, reportes y cierre del MVP

**Proyecto:** Sistema web de gestión de carga lectiva docente — Facultad de Medicina Humana, UPLA  
**Duración:** Semana 4 (5 días hábiles)  
**Sprint:** 4 de 4  
**Enfoque:** ciclo de aprobación, versionado, auditoría, reportes, evaluación, seguridad y despliegue

---

## 1. Objetivo del sprint

Completar el circuito institucional de gestión de carga lectiva: crear una versión de propuesta a partir de asignaciones, enviarla a revisión, registrar observaciones, generar nuevas versiones, aprobar o rechazar únicamente una versión revisada y consultar reportes, indicadores y auditoría.

Este sprint integra también las pruebas globales, corrección de defectos, documentación, respaldo, restauración y preparación del MVP para piloto.

## 2. Alcance funcional

| ID | Requerimiento | Resultado esperado |
|---|---|---|
| RF-022 | Crear versiones de propuesta | Versión asociada a periodo, responsable y fecha |
| RF-023 | Enviar a revisión | Sellar versión y bloquear edición directa |
| RF-024 | Registrar dictamen | Conforme/observada, comentarios, fecha y responsable |
| RF-025 | Devolver propuestas | Nueva versión conservando historial |
| RF-026 | Aprobar/rechazar | Solo versión con revisión previa documentada |
| RF-027 | Reportar cobertura | Secciones completas y horas cubiertas |
| RF-028 | Reportar carga docente | Carga, disponibilidad, alertas y asignaturas sin cobertura |
| RF-029 | Exportar reportes | CSV y PDF, sujeto a validación del formato |
| RF-030 | Auditar operaciones | Usuario, fecha, operación y referencia |
| RF-031 | Conservar datos de evaluación | Datos observables sin mezclar pretest y postest |
| RF-032 | Exportar evidencia | Indicadores, conteos y denominadores; cero como N/A cuando corresponda |

## 3. Actividades técnicas

### 3.1 Versiones y flujo de estados

Implementar estados controlados, por ejemplo:

- `BORRADOR`
- `EN_REVISION`
- `OBSERVADA`
- `REVISADA`
- `APROBADA`
- `RECHAZADA`

Los nombres definitivos deben validarse con UPLA. La transición debe ejecutarse mediante casos de uso del backend, no mediante actualización libre del campo `estado`.

Flujo:

1. ACT-02 crea una versión de propuesta para un periodo.
2. El backend captura la información de asignaciones y cálculos correspondientes.
3. ACT-02 valida alertas y envía la versión.
4. El backend registra fecha, actor y versión exacta; la congela para evitar edición directa.
5. ACT-03 revisa cobertura, conflictos y evidencias.
6. ACT-03 registra dictamen y comentarios.
7. Si existen observaciones, devuelve la propuesta; ACT-02 corrige y genera una nueva versión.
8. Si la revisión es conforme, ACT-04 puede aprobar o rechazar la versión revisada.
9. El backend verifica permiso, estado, revisión previa y versión exacta.
10. La decisión queda registrada y la versión se conserva inmutable.

### 3.2 Backend

1. Crear módulos `propuestas`, `versiones_propuesta`, `revisiones`, `decisiones`, `reportes` y `auditoria`.
2. Implementar creación y numeración de versiones.
3. Guardar una instantánea consistente de asignaciones, cálculos y alertas.
4. Implementar transiciones de estado permitidas.
5. Bloquear modificaciones a versiones enviadas o aprobadas.
6. Registrar observaciones y dictámenes con actor y fecha.
7. Exigir revisión previa para aprobar o rechazar.
8. Verificar autorización por rol y por recurso.
9. Implementar reportes de cobertura y carga docente.
10. Implementar exportación CSV/PDF según permisos.
11. Registrar auditoría de operaciones críticas.
12. Implementar métricas/datos observables para evaluación.
13. Identificar denominadores cero como no aplicables y explicar el motivo.
14. Ejecutar pruebas integrales y optimizar consultas.

### 3.3 Frontend

- Bandeja de propuestas por estado y periodo.
- Vista de detalle de versión congelada.
- Comparación entre versiones cuando exista una versión nueva.
- Formulario de envío a revisión.
- Panel de revisión para ACT-03.
- Formulario de observaciones y dictamen.
- Panel de aprobación/rechazo para ACT-04.
- Historial de decisiones.
- Dashboard de cobertura y carga docente.
- Exportación con confirmación de filtros y alcance.
- Panel de auditoría de solo lectura para perfiles autorizados.
- Vistas de indicadores de evaluación.

### 3.4 Base de datos

Entidades previstas:

- `propuestas_carga`
- `versiones_propuesta`
- `revisiones_propuesta`
- `observaciones_propuesta`
- `decisiones_propuesta`
- `eventos_auditoria`
- `registros_evaluacion` o estructura equivalente

Cada versión debe tener identificador, número, periodo, responsable, fecha, estado y referencia a los datos congelados. La aprobación debe apuntar a la versión exacta, no únicamente a la propuesta general.

## 4. Seguridad del flujo de aprobación

- ACT-02 no puede aprobar.
- ACT-03 no puede aprobar si su rol solo contempla revisión.
- ACT-01 no obtiene autoridad académica implícita por ser administrador técnico.
- ACT-04 solo aprueba/rechaza si la versión está en estado revisado conforme a la política.
- No aceptar `approved=true`, `estado=APROBADA` ni `aprobador_id` enviados por el navegador.
- El actor se obtiene de la sesión autenticada del servidor.
- Verificar permiso y estado en cada operación.
- Usar transacciones para evitar doble aprobación o cambios concurrentes.
- Mantener historial inmutable de versiones, dictámenes y decisiones.
- Registrar intentos denegados y operaciones críticas.
- Los reportes deben reflejar la versión seleccionada y no mezclar datos de borrador con datos aprobados.

## 5. Reportes e indicadores

Como mínimo:

1. Cobertura por periodo y sección.
2. Horas requeridas, asignadas y pendientes.
3. Cobertura por asignatura y componente.
4. Carga por docente y dedicación.
5. Disponibilidad documentada.
6. Alertas de solapamiento, perfil y rangos.
7. Asignaturas o secciones sin cobertura.
8. Estado de propuestas y tiempos del flujo, si existen datos suficientes.
9. Historial de versiones, revisión y decisión.
10. Indicadores de evaluación definidos en la matriz de operacionalización.

Las fórmulas de indicadores deben documentarse y validarse. Si el denominador es cero, presentar `N/A` con explicación; no mostrar cero como si fuera un resultado medido.

## 6. Plan diario

| Día | Actividades | Evidencia |
|---|---|---|
| 1 | Versiones, instantánea y envío a revisión | Versión congelada en bandeja |
| 2 | Revisión, observaciones, devolución y nueva versión | Historial de versiones |
| 3 | Aprobación/rechazo y auditoría | Decisión protegida y trazable |
| 4 | Reportes, exportaciones e indicadores | Reportes comparados con datos base |
| 5 | Pruebas end-to-end, seguridad, regresión, respaldo y demo final | MVP completo validado |

## 7. Pruebas del sprint

### 7.1 Flujo completo

- Crear propuesta desde asignaciones válidas.
- Enviar propuesta a revisión.
- Intentar editar versión enviada: debe bloquearse.
- Registrar revisión conforme.
- Aprobar versión exacta.
- Registrar rechazo con motivo.
- Registrar observaciones y devolver.
- Crear nueva versión sin eliminar la anterior.
- Verificar historial completo.

### 7.2 Seguridad de aprobación

- Operador intenta aprobar: `403`.
- Auditor intenta modificar: `403`.
- Administrador intenta aprobar sin permiso explícito: `403`.
- Aprobador intenta aprobar una propuesta sin revisión: bloqueo.
- Cliente envía `estado=APROBADA`: ignorado/rechazado.
- Cliente modifica `aprobador_id`: ignorado/rechazado.
- Usuario intenta aprobar una versión distinta a la revisada: bloqueo.
- Dos solicitudes simultáneas de aprobación: solo una decisión válida.
- Intento de editar una versión aprobada: bloqueo.

### 7.3 Reportes y exportación

- Comparar cobertura del reporte con los datos de la versión.
- Verificar horas por docente y componente.
- Verificar filtros por periodo y estado.
- Confirmar que los datos exportados coincidan con la vista autorizada.
- Verificar que un usuario no exporte datos fuera de su permiso.
- Verificar denominadores cero y N/A.
- Verificar que no se mezclen datos de periodos/versiones.

### 7.4 Auditoría

- Registrar alta, modificación y desactivación.
- Registrar envío, revisión, devolución y decisión.
- Verificar actor, fecha, acción y referencia.
- Confirmar que un usuario normal no pueda alterar o borrar logs.
- Evitar almacenar contraseñas, tokens o datos secretos en eventos.

### 7.5 Pruebas globales

- Ejecutar regresión de RF-001 a RF-032.
- Pruebas de autorización cruzada entre los seis roles.
- Pruebas de XSS, SQL injection, CSRF, BOLA/IDOR y mass assignment.
- Pruebas de rendimiento con volumen de datos acordado.
- Pruebas de restauración de respaldo.
- Verificación HTTPS, cookies y cabeceras de seguridad.
- Pruebas de instalación desde ambiente limpio.

## 8. Entregables

1. Módulo de propuestas y versionado.
2. Flujo de revisión, observación y aprobación/rechazo.
3. Protección de versiones congeladas.
4. Reportes de cobertura y carga docente.
5. Exportación CSV/PDF según formato validado.
6. Auditoría de operaciones críticas.
7. Módulo de indicadores y exportación de evidencias.
8. Suite de pruebas de aceptación y regresión.
9. Manual técnico de instalación y configuración.
10. Manual breve de usuario por rol.
11. Evidencia de respaldo y restauración.
12. Versión candidata del MVP para piloto.

## 9. Criterios de aceptación final

- El circuito desde demanda hasta aprobación funciona de extremo a extremo.
- Las propuestas tienen versiones identificables e historial conservado.
- Una versión enviada a revisión o aprobada no puede editarse directamente.
- No se puede aprobar sin revisión documentada.
- Solo ACT-04 con permiso válido puede decidir.
- Los reportes coinciden con la versión congelada.
- Las exportaciones respetan los permisos.
- La auditoría conserva actor, fecha, operación y referencia.
- Los indicadores identifican denominadores cero.
- Las pruebas funcionales, de seguridad y regresión pasan.
- La restauración de respaldo se ha probado.
- La documentación permite desplegar el sistema en un ambiente limpio.
- El responsable institucional valida el MVP.

## 10. Cierre y puesta en piloto

Antes de producción:

1. Confirmar reglas institucionales, topes, equivalencias y formato oficial.
2. Validar roles de revisión y aprobación.
3. Cargar datos de prueba y ejecutar aceptación con usuarios.
4. Resolver defectos críticos y altos.
5. Revisar configuración de secretos, HTTPS, CORS, cookies y base de datos.
6. Configurar respaldos y monitoreo.
7. Ejecutar restauración de prueba.
8. Documentar soporte, incidencias y responsables.
9. Obtener autorización institucional para el piloto.

No se debe declarar conformidad normativa o seguridad absoluta por haber completado pruebas internas. La liberación debe basarse en evidencias y aceptación formal.

## 11. Riesgos y mitigación

| Riesgo | Mitigación |
|---|---|
| Flujo institucional distinto al propuesto | Validación del procedimiento antes de activar aprobación |
| Cambios de una versión histórica | Congelamiento y pruebas de inmutabilidad |
| Reportes no coinciden con propuesta | Reportar desde una versión/instantánea identificada |
| Exposición en exportaciones | Autorización, filtros y registro de descargas |
| Falta de tiempo para pruebas | Reservar el día 5 para estabilización; no añadir alcance nuevo |
| Datos reales no autorizados | Utilizar datos de prueba hasta contar con autorización |

## 12. Definición de terminado

El Sprint 4 termina cuando el sistema ejecuta el proceso completo, los reportes y la auditoría son consistentes, la seguridad ha sido verificada, la instalación y restauración están documentadas y el MVP queda presentado para aceptación institucional.
