# Informe de historias de usuario — Responsable académico / revisor

**Proyecto:** Sistema web de gestión de carga lectiva docente  
**Institución:** Facultad de Medicina Humana – Universidad Peruana Los Andes (UPLA)  
**Actor:** ACT-03 — Responsable académico / revisor  
**Rol:** Revisión de propuestas, verificación de reglas y cobertura, registro de dictámenes y observaciones.

## 1. Objetivo del actor

Como responsable académico, necesito revisar las versiones de propuestas de carga lectiva, verificar su consistencia y registrar un dictamen sustentado, para que únicamente las propuestas revisadas continúen al proceso de aprobación.

## 2. Historias de usuario

### HU-REV-01 — Iniciar sesión
**Como** responsable académico, **quiero** autenticarme con mi cuenta individual, **para** acceder a la bandeja y a las funciones de revisión autorizadas.

**Criterios de aceptación**
- El sistema permite el acceso solo a cuentas activas con credenciales válidas.
- Se muestra el menú correspondiente al rol de revisor.
- Las acciones no autorizadas son denegadas.
- Puedo cerrar sesión.

**Trazabilidad:** RF-001 y RF-002; RNF-001, RNF-002 y RNF-003.

### HU-REV-02 — Consultar propuestas pendientes
**Como** responsable académico, **quiero** visualizar las propuestas enviadas a revisión, **para** organizar el trabajo de evaluación por periodo y estado.

**Criterios de aceptación**
- Puedo consultar las propuestas que se encuentran en estado de revisión.
- La lista identifica periodo, versión, responsable y fecha de envío.
- Puedo abrir el detalle de una propuesta autorizada.
- No puedo modificar directamente la versión enviada por el operador.

**Trazabilidad:** RF-023 y RF-024.

### HU-REV-03 — Revisar el detalle de una propuesta
**Como** responsable académico, **quiero** consultar las asignaciones, horas, docentes, componentes y sustentos de una propuesta, **para** comprobar su integridad académica y operativa.

**Criterios de aceptación**
- Puedo consultar asignaciones por sección, asignatura, componente y docente.
- Puedo revisar las horas requeridas y asignadas.
- Puedo consultar disponibilidad, perfiles, fuentes de sustento y alertas.
- Puedo identificar datos faltantes o inconsistencias.
- La información consultada corresponde a la versión seleccionada.

**Trazabilidad:** RF-012, RF-018, RF-019, RF-020, RF-027 y RF-028.

### HU-REV-04 — Verificar cobertura académica
**Como** responsable académico, **quiero** consultar la cobertura de secciones y horas lectivas, **para** identificar componentes sin asignación suficiente antes de emitir mi dictamen.

**Criterios de aceptación**
- El sistema muestra secciones completas e incompletas.
- Se visualizan horas requeridas y horas efectivamente cubiertas.
- No se contabiliza dos veces una misma hora requerida.
- Si el denominador de un indicador es cero, se muestra “N/A” con su motivo.
- Los resultados corresponden a la versión revisada.

**Trazabilidad:** RF-021, RF-027 y RF-028; CA-06, CA-07 y CA-11.

### HU-REV-05 — Registrar dictamen conforme
**Como** responsable académico, **quiero** registrar un dictamen de conformidad, **para** dejar constancia de que la propuesta revisada cumple las condiciones verificadas.

**Criterios de aceptación**
- Puedo seleccionar el dictamen “conforme”.
- El sistema registra propuesta, versión, revisor y fecha.
- El dictamen queda asociado a la versión revisada.
- La propuesta puede continuar al flujo de aprobación únicamente con revisión documentada.

**Trazabilidad:** RF-024 y RF-026; CA-08.

### HU-REV-06 — Registrar observaciones y devolver propuesta
**Como** responsable académico, **quiero** registrar observaciones y devolver una propuesta, **para** que el operador corrija los incumplimientos detectados.

**Criterios de aceptación**
- Puedo seleccionar el dictamen “observada”.
- Registro comentarios claros sobre los aspectos que deben corregirse.
- El sistema registra revisor y fecha.
- La propuesta vuelve al operador para su atención.
- La versión observada se conserva y no se sobrescribe.
- El operador puede generar una nueva versión vinculada al historial.

**Trazabilidad:** RF-024 y RF-025; CA-09.

### HU-REV-07 — Consultar historial de revisión
**Como** responsable académico, **quiero** consultar las versiones, dictámenes y observaciones anteriores, **para** verificar la evolución de la propuesta y evitar que se pierda el contexto de las decisiones.

**Criterios de aceptación**
- Puedo consultar las versiones relacionadas de una propuesta.
- Cada revisión muestra dictamen, comentarios, responsable y fecha.
- La información histórica se mantiene disponible para consulta autorizada.
- No puedo alterar revisiones ya registradas.

**Trazabilidad:** RF-025 y RF-030; RNF-011.

### HU-REV-08 — Consultar reportes de planificación
**Como** responsable académico, **quiero** consultar reportes de cobertura y carga por docente, **para** sustentar mi revisión con información consolidada.

**Criterios de aceptación**
- Puedo filtrar reportes por periodo.
- Puedo revisar carga por docente, disponibilidad, alertas y asignaturas sin cobertura.
- Los resultados se corresponden con la versión consultada.
- La exportación se habilita solo si mi rol cuenta con ese permiso.

**Trazabilidad:** RF-027, RF-028 y RF-029.

## 3. Restricciones del rol

- El revisor no crea ni modifica las asignaciones de la propuesta.
- No puede aprobar o rechazar institucionalmente una propuesta; esa decisión corresponde al ACT-04.
- Debe registrar dictamen, comentarios, responsable y fecha.
- La revisión debe corresponder a una versión identificable y conservar su historial.

## 4. Fuera del alcance del actor

No administra usuarios ni parámetros, no registra la demanda ni prepara las asignaciones ordinarias, y no reemplaza la decisión de la autoridad aprobadora.

## 5. Observaciones pendientes de validación

- Cargo institucional que desempeñará el rol de revisor.
- Lista de verificaciones obligatorias para emitir dictamen conforme.
- Plazos y procedimiento formal de revisión.
- Si una propuesta puede tener más de un revisor o dictamen.
- Si la separación entre revisión y aprobación será adoptada por UPLA.
