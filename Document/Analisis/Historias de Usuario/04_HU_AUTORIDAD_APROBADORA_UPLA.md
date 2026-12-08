# Informe de historias de usuario — Autoridad aprobadora

**Proyecto:** Sistema web de gestión de carga lectiva docente  
**Institución:** Facultad de Medicina Humana – Universidad Peruana Los Andes (UPLA)  
**Actor:** ACT-04 — Autoridad aprobadora  
**Rol:** Decisión institucional de aprobación o rechazo de versiones previamente revisadas.

## 1. Objetivo del actor

Como autoridad aprobadora, necesito consultar propuestas que cuenten con una revisión documentada y emitir una decisión sustentada, para formalizar el resultado del proceso de planificación de carga lectiva dentro de mis atribuciones.

## 2. Historias de usuario

### HU-APR-01 — Iniciar sesión

**Como** autoridad aprobadora, **quiero** ingresar mediante mis credenciales individuales, **para** acceder a las propuestas y decisiones que tengo autorizadas.

**Criterios de aceptación**
- Solo una cuenta activa con credenciales válidas puede iniciar sesión.
- El sistema muestra las funciones del rol aprobador.
- Las operaciones no autorizadas son denegadas.
- Puedo cerrar sesión.

**Trazabilidad:** RF-001 y RF-002; RNF-001, RNF-002 y RNF-003.

### HU-APR-02 — Consultar propuestas pendientes de aprobación

**Como** autoridad aprobadora, **quiero** visualizar las propuestas que tienen revisión previa documentada, **para** identificar aquellas sobre las que puedo emitir una decisión.

**Criterios de aceptación**
- La bandeja muestra propuestas pendientes de decisión.
- Cada registro identifica periodo, versión, responsable y estado.
- El sistema impide iniciar una aprobación si no existe revisión fechada.
- Las propuestas observadas o sin revisión no aparecen como habilitadas para aprobación.

**Trazabilidad:** RF-026; CA-08.

### HU-APR-03 — Consultar revisión y evidencias de la propuesta

**Como** autoridad aprobadora, **quiero** consultar el dictamen del revisor, sus comentarios y los datos de la propuesta, **para** fundamentar mi decisión.

**Criterios de aceptación**
- Puedo consultar el dictamen de revisión y su fecha.
- Puedo consultar las asignaciones, horas, cobertura y alertas de la versión.
- Puedo acceder al historial y a los sustentos autorizados.
- La información visualizada corresponde a la versión que será objeto de decisión.

**Trazabilidad:** RF-024, RF-027, RF-028 y RF-030.

### HU-APR-04 — Aprobar una propuesta

**Como** autoridad aprobadora, **quiero** aprobar una versión que cuente con revisión previa documentada, **para** registrar su aceptación institucional.

**Criterios de aceptación**
- Solo puedo aprobar una versión con revisión previa registrada.
- El sistema solicita confirmación de la decisión.
- Se registra autoridad, fecha, versión y decisión.
- La propuesta cambia al estado aprobado definido por el flujo.
- La versión aprobada queda identificada y sus datos deben conservarse para consulta e informes.

**Trazabilidad:** RF-026 y RF-030; CA-08 y CA-12.

### HU-APR-05 — Rechazar una propuesta

**Como** autoridad aprobadora, **quiero** rechazar una propuesta revisada indicando el motivo, **para** dejar constancia de que no ha sido aceptada y permitir que se siga el procedimiento institucional correspondiente.

**Criterios de aceptación**
- Solo puedo rechazar una versión con revisión previa documentada.
- El sistema solicita registrar el motivo del rechazo.
- Se registra autoridad, fecha, versión y decisión.
- La propuesta conserva el historial de revisiones y decisiones.
- El estado posterior al rechazo debe seguir el flujo institucional configurado.

**Trazabilidad:** RF-026 y RF-030.

### HU-APR-06 — Consultar reportes de cobertura y carga

**Como** autoridad aprobadora, **quiero** consultar los reportes de cobertura por sección y carga por docente, **para** evaluar el resultado de la planificación antes y después de la decisión.

**Criterios de aceptación**
- Puedo filtrar los reportes por periodo.
- Puedo consultar secciones completas, horas cubiertas, carga por docente, alertas y asignaturas sin cobertura.
- Los reportes identifican la versión de propuesta a la que corresponden.
- Los indicadores con denominador cero se muestran como “N/A”, indicando el motivo.

**Trazabilidad:** RF-027 y RF-028; CA-11 y CA-12.

### HU-APR-07 — Exportar propuesta e indicadores

**Como** autoridad aprobadora, **quiero** exportar la propuesta y sus indicadores en los formatos autorizados, **para** disponer de evidencia de la decisión y de la planificación.

**Criterios de aceptación**
- Puedo seleccionar periodo y versión.
- La exportación corresponde a la versión consultada.
- Los valores exportados coinciden con los datos del sistema.
- Los formatos CSV y PDF son una propuesta técnica pendiente de validación institucional.

**Trazabilidad:** RF-029, RF-031 y RF-032.

## 3. Restricciones del rol

- No puede aprobar una propuesta sin revisión previa fechada.
- La decisión debe quedar asociada a una versión concreta.
- El rechazo debe conservar su motivo.
- La autoridad no debe modificar directamente las asignaciones para alterar la versión que está evaluando.
- Las atribuciones reales del rol deben corresponder al procedimiento formal de UPLA.

## 4. Fuera del alcance del actor

No administra usuarios ni parámetros, no registra demanda ni asignaciones y no sustituye al responsable académico que emite el dictamen de revisión.

## 5. Observaciones pendientes de validación

- Cargo o autoridad institucional que tendrá la atribución de aprobar.
- Si la decisión formal contempla únicamente aprobar/rechazar o también devolver.
- Qué documento, acta o constancia representa la aprobación.
- Flujo y estado que debe seguir una propuesta rechazada.
- Necesidad de más de una aprobación o aprobación colegiada.
