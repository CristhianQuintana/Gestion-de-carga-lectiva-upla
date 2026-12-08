# Informe de historias de usuario — Consulta institucional / auditor

**Proyecto:** Sistema web de gestión de carga lectiva docente  
**Institución:** Facultad de Medicina Humana – Universidad Peruana Los Andes (UPLA)  
**Actor:** ACT-06 — Consulta institucional / auditor  
**Rol:** Consulta de solo lectura de reportes, estados, evidencias y eventos autorizados.

> **Condición de alcance:** El perfil de consulta institucional/auditor se plantea como propuesta en la especificación del MVP. Los permisos concretos deben ser definidos y aprobados por UPLA.

## 1. Objetivo del actor

Como usuario de consulta institucional o auditor, necesito acceder en modo de solo lectura a reportes, estados y evidencias autorizadas, para verificar la trazabilidad del proceso de planificación de carga lectiva sin alterar los registros.

## 2. Historias de usuario

### HU-AUD-01 — Iniciar sesión
**Como** auditor, **quiero** ingresar con credenciales individuales, **para** acceder a la información que mi rol tiene autorizada.

**Criterios de aceptación**
- Solo puedo ingresar con una cuenta activa y credenciales válidas.
- El sistema muestra únicamente las funciones de consulta autorizadas.
- Las operaciones de edición son denegadas.
- Puedo cerrar sesión.

**Trazabilidad:** RF-001 y RF-002; RNF-001, RNF-002 y RNF-003; CA-10.

### HU-AUD-02 — Consultar eventos de auditoría
**Como** auditor, **quiero** consultar los eventos registrados por el sistema, **para** verificar quién realizó una operación, cuándo ocurrió y qué registro fue afectado.

**Criterios de aceptación**
- Puedo filtrar por periodo, expediente o propuesta, usuario y tipo de operación, según los filtros habilitados.
- Cada evento muestra usuario, fecha, operación y referencia del registro afectado.
- Puedo consultar altas, cambios, revisiones y aprobaciones dentro de mi autorización.
- No puedo editar ni eliminar eventos de auditoría.

**Trazabilidad:** RF-030; RNF-011; CU-13; CA-10.

### HU-AUD-03 — Consultar estados e historial de propuestas
**Como** auditor, **quiero** consultar el estado y el historial de versiones de las propuestas, **para** comprobar la secuencia de elaboración, revisión y decisión.

**Criterios de aceptación**
- Puedo consultar las versiones disponibles de una propuesta autorizada.
- Se muestran fechas, responsables, dictámenes, observaciones y decisiones registradas.
- La información histórica no puede modificarse desde mi rol.
- El sistema permite distinguir versiones observadas, revisadas y aprobadas.

**Trazabilidad:** RF-022 a RF-026 y RF-030; RNF-011.

### HU-AUD-04 — Consultar indicadores y evidencias
**Como** auditor, **quiero** consultar los indicadores y sus evidencias, **para** verificar los datos que respaldan la evaluación del proceso.

**Criterios de aceptación**
- Puedo seleccionar periodo e indicadores autorizados.
- El sistema presenta los datos observables y las evidencias disponibles.
- Se conservan separados los registros de pretest y postest.
- Los indicadores con denominador cero se muestran como “N/A” e incluyen el motivo.
- El sistema no presenta como resultado medido un valor que no tenga evidencia.

**Trazabilidad:** RF-031 y RF-032; CA-11.

### HU-AUD-05 — Exportar evidencias autorizadas
**Como** auditor, **quiero** exportar indicadores, conteos y evidencias permitidas, **para** utilizarlos en actividades de verificación y evaluación institucional.

**Criterios de aceptación**
- Puedo seleccionar periodo, indicador y momento de medición.
- La exportación incluye numeradores, denominadores y referencias de evidencia cuando estén disponibles.
- Los denominadores iguales a cero se identifican como no aplicables.
- Solo se exportan datos autorizados para mi rol.
- La exportación no permite alterar los registros originales.

**Trazabilidad:** RF-031 y RF-032; CU-14; RNF-012.

### HU-AUD-06 — Consultar reportes en modo de solo lectura
**Como** auditor, **quiero** consultar reportes de cobertura y carga docente autorizados, **para** contrastar los resultados del sistema con las evidencias del proceso.

**Criterios de aceptación**
- Puedo consultar los reportes habilitados para mi perfil.
- Los reportes identifican el periodo y la versión de propuesta utilizada.
- Los resultados son reproducibles a partir de los datos registrados.
- No puedo modificar filtros persistentes, asignaciones ni datos fuente de manera que altere la planificación.

**Trazabilidad:** RF-027, RF-028, RF-031 y RF-032; RNF-014.

## 3. Restricciones del rol

- Es un perfil de solo lectura.
- No puede crear, editar o desactivar usuarios.
- No puede modificar catálogos, demanda, disponibilidad ni asignaciones.
- No puede revisar, observar, aprobar o rechazar propuestas.
- No puede editar ni eliminar registros de auditoría.
- Solo puede acceder a reportes y evidencias autorizados.

## 4. Fuera del alcance del actor

No realiza actividades operativas de planificación ni decisiones académicas. La consulta institucional no implica acceso irrestricto a datos personales o documentos reservados.

## 5. Observaciones pendientes de validación

- Qué oficinas o cargos institucionales utilizarán este perfil.
- Qué información y documentos podrán consultar.
- Si el perfil auditor será distinto del perfil de consulta institucional.
- Qué filtros, periodos de retención y formatos de exportación estarán permitidos.
- Procedimiento institucional para solicitar acceso a evidencias restringidas.
