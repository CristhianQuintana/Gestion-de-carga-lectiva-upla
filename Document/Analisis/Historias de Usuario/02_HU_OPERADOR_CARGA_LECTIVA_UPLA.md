# Informe de historias de usuario — Operador de carga lectiva

**Proyecto:** Sistema web de gestión de carga lectiva docente  
**Institución:** Facultad de Medicina Humana – Universidad Peruana Los Andes (UPLA)  
**Actor:** ACT-02 — Operador de carga lectiva / administrativo  
**Rol:** Configuración académica, registro de demanda y disponibilidad documentada, asignación de horas y elaboración de propuestas.

## 1. Objetivo del actor

Como operador de carga lectiva, necesito registrar y mantener la información académica del periodo, documentar la demanda y disponibilidad, asignar docentes a los componentes de las secciones y preparar propuestas verificables para su revisión.

## 2. Historias de usuario

### HU-OPE-01 — Iniciar sesión
**Como** operador, **quiero** ingresar con mi cuenta individual, **para** acceder a las funciones de planificación que tengo autorizadas.

**Criterios de aceptación**
- Una cuenta activa con credenciales válidas puede iniciar sesión.
- Una cuenta inactiva o con credenciales incorrectas no puede ingresar.
- El menú presenta únicamente las funciones autorizadas para el rol.
- Puedo cerrar mi sesión.

**Trazabilidad:** RF-001 y RF-002; RNF-001, RNF-002 y RNF-003.

### HU-OPE-02 — Registrar un periodo académico
**Como** operador, **quiero** crear y administrar periodos académicos, **para** organizar la planificación de carga lectiva por ciclo.

**Criterios de aceptación**
- Puedo registrar identificador, fechas y estado del periodo.
- El identificador del periodo debe ser único.
- El sistema valida la consistencia de las fechas.
- Puedo consultar los periodos registrados.

**Trazabilidad:** RF-004.

### HU-OPE-03 — Gestionar asignaturas
**Como** operador, **quiero** registrar y actualizar asignaturas con sus códigos, nombres, ciclos y horas teóricas/prácticas, **para** disponer de un catálogo académico consistente.

**Criterios de aceptación**
- Puedo crear y editar los datos permitidos de una asignatura.
- El sistema valida los campos obligatorios y la unicidad del código según la regla definida.
- Las horas teóricas y prácticas se mantienen diferenciadas.
- Las asignaturas pueden asociarse a las secciones del periodo correspondiente.

**Trazabilidad:** RF-005.

### HU-OPE-04 — Gestionar docentes
**Como** operador, **quiero** registrar y actualizar docentes y sus datos académicos mínimos, **para** utilizarlos en la planificación de carga.

**Criterios de aceptación**
- Puedo registrar los datos requeridos del docente y su tipo de dedicación.
- Puedo actualizar la información permitida.
- El sistema evita duplicidades de identificación conforme a la clave institucional definida.
- La información queda disponible para disponibilidad, perfiles y asignaciones.

**Trazabilidad:** RF-006.

### HU-OPE-05 — Registrar secciones y componentes
**Como** operador, **quiero** registrar secciones por asignatura y periodo y separar sus componentes de teoría y práctica, **para** definir las unidades concretas que requieren cobertura docente.

**Criterios de aceptación**
- Cada sección queda vinculada a una asignatura y a un periodo.
- No se admiten códigos duplicados para la misma asignatura y periodo.
- Puedo registrar componentes separados de teoría y práctica.
- Cada componente registra las horas requeridas.
- El sistema identifica relaciones incompletas antes de permitir continuar.

**Trazabilidad:** RF-007 y RF-008; CA-01 y CA-02.

### HU-OPE-06 — Registrar demanda académica
**Como** operador, **quiero** registrar la demanda estimada o documentada por asignatura y sección, **para** sustentar la cantidad de grupos y horas que deben programarse.

**Criterios de aceptación**
- Puedo asociar la demanda a un periodo, asignatura y sección.
- Registro horas, fecha y fuente de sustento.
- Puedo identificar si la demanda es estimada o documentada.
- Si faltan horas o fuente de sustento, el sistema identifica el registro como incompleto o no sustentado.
- Puedo consultar las secciones que todavía no tienen horas definidas.

**Trazabilidad:** RF-009 y RF-010.

### HU-OPE-07 — Registrar disponibilidad docente
**Como** operador, **quiero** registrar las franjas de disponibilidad de cada docente para un periodo, **para** utilizar información documentada durante la asignación.

**Criterios de aceptación**
- Puedo registrar día, hora de inicio, hora de fin, vigencia y fuente de la disponibilidad.
- El sistema valida que la hora de fin sea posterior a la hora de inicio.
- Los intervalos superpuestos generan una advertencia o validación según la regla configurada.
- La disponibilidad queda asociada al docente y al periodo.
- Si no existe información, el sistema debe mostrar “no documentada”, no asumir que el docente está disponible.

**Trazabilidad:** RF-011; CA-03.

### HU-OPE-08 — Consultar disponibilidad docente
**Como** operador, **quiero** consultar la disponibilidad documentada por docente, periodo y franja, **para** identificar compatibilidades antes de asignar horas.

**Criterios de aceptación**
- Puedo filtrar por docente, periodo, día y hora.
- El sistema muestra los intervalos registrados, su fuente y fecha.
- Si no hay registros, informa que la disponibilidad no está documentada.
- La consulta no transforma la ausencia de datos en disponibilidad confirmada.

**Trazabilidad:** RF-012.

### HU-OPE-09 — Registrar requisitos de perfil docente
**Como** operador, **quiero** registrar los requisitos de perfil de cada asignatura y las evidencias de cumplimiento de los docentes, **para** comprobar la correspondencia entre el perfil requerido y el docente asignado.

**Criterios de aceptación**
- Puedo registrar requisitos aplicables a una asignatura.
- Puedo asociar evidencias de cumplimiento a un docente.
- El sistema identifica requisitos sin evidencia.
- La validación solo se aplica cuando existen requisitos y evidencias configurados.
- No se considera cumplido un requisito sin respaldo registrado.

**Trazabilidad:** RF-013 y RF-019.

### HU-OPE-10 — Consultar y aplicar rangos de horas
**Como** operador, **quiero** consultar los rangos de horas lectivas vigentes por dedicación y periodo, **para** verificar la carga asignada con parámetros autorizados.

**Criterios de aceptación**
- El sistema muestra el rango vigente y su fuente.
- Si no existe un rango sustentado, el sistema lo identifica como pendiente.
- No se utilizan valores normativos inventados o predeterminados.
- Los cambios de rango no alteran las horas ya registradas, pero permiten recalcular la conformidad.

**Trazabilidad:** RF-014 y RF-020; CA-05.

### HU-OPE-11 — Asignar docentes a componentes
**Como** operador, **quiero** asignar docentes a los componentes de teoría o práctica de una sección, **para** construir la propuesta de carga lectiva del periodo.

**Criterios de aceptación**
- Puedo seleccionar una propuesta, sección, componente y docente.
- Registro las horas asignadas y, cuando corresponda, los bloques horarios.
- El sistema valida que las entidades seleccionadas pertenezcan al periodo correspondiente.
- Puedo consultar las asignaciones realizadas.
- Se impiden duplicidades exactas de asignación según las restricciones definidas.

**Trazabilidad:** RF-015.

### HU-OPE-12 — Calcular horas asignadas
**Como** operador, **quiero** que el sistema calcule las horas asignadas por docente, componente y periodo, **para** evitar sumas manuales y reducir errores de consolidación.

**Criterios de aceptación**
- El sistema suma las asignaciones activas de cada docente.
- Los totales se presentan diferenciados por componente y periodo.
- Los resultados se actualizan cuando una asignación cambia.
- Los reportes utilizan la misma definición de cálculo.

**Trazabilidad:** RF-016; CA-02 y CA-12.

### HU-OPE-13 — Detectar solapamientos horarios
**Como** operador, **quiero** que el sistema detecte bloques horarios superpuestos de un mismo docente, **para** evitar asignaciones incompatibles.

**Criterios de aceptación**
- El sistema compara día y rango horario de las asignaciones del docente.
- Si existe solapamiento, muestra una alerta y bloquea la operación según la regla aprobada.
- Solo se permite continuar cuando existe una excepción autorizada y documentada.
- La excepción conserva motivo, responsable y fecha de autorización.

**Trazabilidad:** RF-017; CA-04.

### HU-OPE-14 — Validar disponibilidad y perfil
**Como** operador, **quiero** que el sistema contraste cada asignación con la disponibilidad y el perfil documentados, **para** detectar incompatibilidades antes de enviar la propuesta.

**Criterios de aceptación**
- Una asignación fuera de la disponibilidad registrada se identifica como incompatible.
- Una asignación que no cumple un requisito de perfil aplicable genera una alerta.
- El sistema indica qué regla o evidencia originó la alerta.
- No se considera disponible un intervalo sin documentación.

**Trazabilidad:** RF-018 y RF-019; CA-03.

### HU-OPE-15 — Detectar exceso o defecto de horas
**Como** operador, **quiero** recibir alertas cuando la carga de un docente esté fuera del rango vigente, **para** corregir la asignación o solicitar una excepción justificada.

**Criterios de aceptación**
- El sistema compara las horas calculadas con el rango vigente.
- Identifica exceso, defecto o conformidad.
- Una excepción requiere justificación y autorización registrada.
- La alerta no modifica automáticamente las horas asignadas.

**Trazabilidad:** RF-020; CA-05.

### HU-OPE-16 — Evitar doble conteo de cobertura
**Como** operador, **quiero** que el sistema evite contabilizar dos veces una misma hora requerida, **para** obtener indicadores reales de cobertura.

**Criterios de aceptación**
- Una misma hora requerida no se contabiliza más de una vez.
- La cobertura no puede superar el 100 % por duplicidad.
- El sistema identifica registros duplicados o superpuestos que afecten el cálculo.

**Trazabilidad:** RF-021; CA-07.

### HU-OPE-17 — Crear versiones de propuestas
**Como** operador, **quiero** crear una propuesta de carga por periodo y conservar sus versiones, **para** preparar y actualizar la planificación sin perder el historial.

**Criterios de aceptación**
- Puedo crear una propuesta asociada a un periodo.
- Cada versión registra responsable y fecha de creación.
- Una nueva versión mantiene referencia a la versión anterior cuando corresponda.
- Puedo consultar el estado y el historial de versiones.

**Trazabilidad:** RF-022; CA-09.

### HU-OPE-18 — Enviar propuesta a revisión
**Como** operador, **quiero** enviar una versión de propuesta al responsable académico, **para** iniciar formalmente el proceso de revisión.

**Criterios de aceptación**
- Solo puedo enviar una propuesta que cumpla las validaciones requeridas por el flujo.
- El sistema registra fecha y responsable del envío.
- La versión enviada queda bloqueada para edición directa.
- Puedo consultar el estado de revisión.

**Trazabilidad:** RF-023.

### HU-OPE-19 — Atender observaciones y generar nueva versión
**Como** operador, **quiero** consultar las observaciones y generar una nueva versión de la propuesta, **para** corregir los puntos señalados y reenviarla.

**Criterios de aceptación**
- Puedo consultar el dictamen y los comentarios del revisor.
- Puedo corregir la propuesta observada mediante una nueva versión.
- La versión anterior permanece disponible en el historial.
- El sistema diferencia claramente la versión observada de la nueva versión.

**Trazabilidad:** RF-025; CA-09.

### HU-OPE-20 — Consultar cobertura y carga docente
**Como** operador, **quiero** consultar reportes de cobertura por sección, horas cubiertas y carga por docente, **para** identificar faltantes y verificar la planificación.

**Criterios de aceptación**
- Puedo filtrar reportes por periodo.
- El reporte muestra secciones completas, horas requeridas y horas efectivamente cubiertas.
- El reporte muestra carga por docente, alertas y asignaturas sin cobertura.
- Los cálculos evitan el doble conteo.
- Si el denominador es cero, se muestra “N/A” y el motivo.

**Trazabilidad:** RF-027 y RF-028; CA-06, CA-07 y CA-11.

### HU-OPE-21 — Exportar propuestas e indicadores
**Como** operador, **quiero** exportar propuestas e indicadores en los formatos habilitados, **para** entregar información de planificación y evaluación.

**Criterios de aceptación**
- Puedo seleccionar periodo y reporte.
- La exportación corresponde a los datos de la versión consultada.
- Los formatos CSV y PDF se consideran propuestos y requieren validación institucional.
- Los valores exportados coinciden con los mostrados en pantalla.

**Trazabilidad:** RF-029 [PDF/CSV como propuesta], RF-031 y RF-032; CA-12.

## 3. Restricciones del rol

- El operador no puede aprobar propuestas.
- Una versión enviada a revisión no debe editarse directamente.
- La disponibilidad debe estar documentada; la ausencia de registro no equivale a disponibilidad.
- Los rangos de horas y excepciones deben sustentarse en parámetros o autorizaciones vigentes.
- Las asignaciones deben conservar relación con periodo, sección, componente y docente.

## 4. Fuera del alcance del actor

No administra usuarios ni roles (ACT-01), no emite dictamen formal de revisión (ACT-03), no aprueba o rechaza propuestas (ACT-04) y no modifica registros de auditoría.

## 5. Observaciones pendientes de validación

- Fuentes oficiales de demanda académica y disponibilidad.
- Definición institucional de hora lectiva y equivalencia de teoría/práctica.
- Rangos de horas por dedicación y procedimiento de excepciones.
- Formato oficial de propuestas e informes.
- Reglas de cobertura cuando intervienen varios docentes en un componente.
