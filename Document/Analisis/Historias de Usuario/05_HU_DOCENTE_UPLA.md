# Informe de historias de usuario — Docente

**Proyecto:** Sistema web de gestión de carga lectiva docente  
**Institución:** Facultad de Medicina Humana – Universidad Peruana Los Andes (UPLA)  
**Actor:** ACT-05 — Docente  
**Rol:** Consulta de carga lectiva y, si la institución habilita la función, registro o confirmación de disponibilidad.

> **Condición de alcance:** El acceso del docente y el registro/confirmación directa de disponibilidad se encuentran planteados como propuesta en la especificación del MVP. Deben ser aprobados por la institución antes de implementarse.

## 1. Objetivo del actor

Como docente, necesito consultar la carga lectiva que me ha sido asignada y, si se habilita el autoservicio, registrar o confirmar mis franjas de disponibilidad, para conocer mi programación y proporcionar información útil para la planificación.

## 2. Historias de usuario

### HU-DOC-01 — Iniciar sesión
**Como** docente, **quiero** ingresar con mis credenciales individuales, **para** consultar únicamente la información asociada a mi cuenta.

**Criterios de aceptación**
- Si mi cuenta está activa y las credenciales son válidas, puedo iniciar sesión.
- Si la cuenta está inactiva o las credenciales son incorrectas, el sistema deniega el acceso.
- El menú muestra solo las funciones habilitadas para docentes.
- Puedo cerrar sesión.

**Trazabilidad:** RF-001 y RF-002; RNF-001, RNF-002 y RNF-003.

### HU-DOC-02 — Consultar mi carga lectiva
**Como** docente, **quiero** consultar las asignaciones de teoría y práctica asociadas a mi cuenta, **para** conocer las asignaturas, secciones, componentes y horas que me corresponden.

**Criterios de aceptación**
- Solo puedo consultar mi propia información de carga.
- Puedo identificar periodo, asignatura, sección y componente.
- El sistema muestra las horas asignadas y el estado de la propuesta.
- La información corresponde a la versión o estado autorizado para consulta.
- No puedo modificar asignaciones desde esta consulta.

**Trazabilidad:** RF-001, RF-002, RF-016 y RF-028. La consulta de “Mi carga” figura en la navegación propuesta.

### HU-DOC-03 — Consultar mis franjas de disponibilidad
**Como** docente, **quiero** consultar las franjas de disponibilidad registradas a mi nombre, **para** verificar qué información será considerada durante la planificación.

**Criterios de aceptación**
- Solo puedo consultar mi disponibilidad.
- Puedo identificar periodo, día, hora, vigencia y fuente cuando estén disponibles.
- Si no existe información registrada, el sistema informa que la disponibilidad no está documentada.
- No puedo consultar ni modificar la disponibilidad de otros docentes.

**Trazabilidad:** RF-011 y RF-012; función de autoservicio sujeta a aprobación institucional.

### HU-DOC-04 — Registrar mi disponibilidad
**Como** docente, **quiero** registrar mis franjas de disponibilidad para un periodo, **para** proporcionar información actualizada al responsable de la planificación.

**Criterios de aceptación**
- La función está disponible únicamente si la institución habilita el autoservicio docente.
- Puedo registrar día, hora de inicio, hora de fin y vigencia.
- El sistema valida que la hora de fin sea posterior a la hora de inicio.
- El sistema advierte sobre intervalos superpuestos.
- El registro queda asociado a mi cuenta, periodo y fecha de actualización.
- El operador puede consultar la disponibilidad documentada.

**Trazabilidad:** RF-011; función [PROPUESTA].

### HU-DOC-05 — Confirmar o actualizar disponibilidad
**Como** docente, **quiero** confirmar o actualizar mis franjas registradas, **para** comunicar cambios antes de que se cierre la planificación del periodo.

**Criterios de aceptación**
- La función solo se habilita si la institución aprueba el autoservicio.
- Puedo revisar los intervalos vigentes y confirmar su exactitud.
- Puedo actualizar los datos permitidos antes del cierre definido.
- El sistema conserva fecha y responsable de la modificación.
- Los cambios no alteran silenciosamente una propuesta ya enviada o aprobada; deben seguir el procedimiento institucional.

**Trazabilidad:** RF-011 y RF-030; función [PROPUESTA].

## 3. Restricciones del rol

- El docente no asigna su propia carga lectiva.
- No modifica la demanda, las secciones ni los componentes académicos.
- No revisa ni aprueba propuestas.
- No puede consultar datos personales o disponibilidad de otros docentes.
- El autoservicio de disponibilidad requiere autorización institucional expresa.

## 4. Fuera del alcance del actor

La matrícula de estudiantes, el registro de notas, asistencia, pagos y aula virtual están fuera del alcance del MVP. Los estudiantes son beneficiarios de la planificación, pero no requieren cuenta en este sistema.

## 5. Observaciones pendientes de validación

- Si cada docente tendrá una cuenta de acceso.
- Si podrá registrar disponibilidad directamente o esta será registrada por el operador.
- Fechas límite para confirmar disponibilidad.
- Qué documentos o evidencias deben adjuntarse.
- Si el docente podrá visualizar propuestas preliminares o únicamente su carga en estado autorizado.
