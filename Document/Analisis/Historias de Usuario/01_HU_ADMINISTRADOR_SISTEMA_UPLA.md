# Informe de historias de usuario — Administrador del sistema

**Proyecto:** Sistema web de gestión de carga lectiva docente  
**Institución:** Facultad de Medicina Humana – Universidad Peruana Los Andes (UPLA)  
**Actor:** ACT-01 — Administrador del sistema  
**Rol:** Administración de cuentas, roles, permisos y parámetros generales.  
**Base:** Especificación técnica del MVP `Requerimientos_Kely_Sedano.docx`.

## 1. Objetivo del actor

Como administrador del sistema, necesito gestionar las cuentas, los roles y los parámetros generales para controlar el acceso y mantener la configuración operativa del sistema, sin asumir por defecto las funciones de revisión o aprobación académica.

## 2. Historias de usuario

### HU-ADM-01 — Iniciar sesión
**Como** administrador del sistema, **quiero** ingresar con mis credenciales individuales, **para** acceder a las funciones administrativas autorizadas.

**Criterios de aceptación**
- Dado que mi cuenta está activa, cuando ingreso credenciales válidas, entonces el sistema inicia sesión y muestra el menú correspondiente a mi rol.
- Si las credenciales son incorrectas o la cuenta está inactiva, el acceso es rechazado.
- El evento de inicio de sesión queda registrado según la política de auditoría.
- La sesión puede cerrarse explícitamente.

**Trazabilidad:** RF-001; RNF-001, RNF-002 y RNF-003.

### HU-ADM-02 — Administrar cuentas de usuario
**Como** administrador, **quiero** crear, editar y desactivar cuentas, **para** mantener actualizado el acceso de las personas autorizadas.

**Criterios de aceptación**
- Puedo registrar los datos requeridos de una cuenta.
- El sistema impide registrar un correo o identificador único duplicado.
- Puedo modificar los datos permitidos de una cuenta.
- Puedo desactivar una cuenta sin eliminar su historial ni sus registros relacionados.
- El sistema confirma el resultado de cada operación.

**Trazabilidad:** RF-003; RNF-004 y RNF-011.

### HU-ADM-03 — Asignar roles y permisos
**Como** administrador, **quiero** asignar roles y permisos a cada cuenta, **para** limitar las funciones disponibles según las responsabilidades institucionales.

**Criterios de aceptación**
- Puedo asignar uno de los roles habilitados.
- El sistema aplica los permisos del rol en las vistas y operaciones.
- Las operaciones no autorizadas son denegadas también desde el servidor.
- El operador no puede aprobar propuestas y el auditor no puede editar información.
- Los cambios de rol quedan asociados al usuario que los realizó y a su fecha.

**Trazabilidad:** RF-002 y RF-003; RNF-002 y RNF-011; CA-10.

### HU-ADM-04 — Configurar rangos de horas lectivas
**Como** administrador, **quiero** administrar los rangos de horas lectivas por dedicación y periodo, **para** que las validaciones utilicen parámetros institucionales vigentes.

**Criterios de aceptación**
- Puedo registrar un rango indicando dedicación, periodo, vigencia y fuente de sustento.
- El sistema valida que el mínimo no supere al máximo.
- No se aplican topes institucionales predeterminados sin fuente autorizada.
- Si falta sustento normativo, el parámetro se identifica como pendiente y no se presenta como regla confirmada.
- Los cambios conservan su trazabilidad y vigencia.

**Trazabilidad:** RF-014; RNF-004 y RNF-011.

### HU-ADM-05 — Consultar auditoría del sistema
**Como** administrador, **quiero** consultar los eventos críticos del sistema, **para** supervisar las operaciones administrativas y mantener trazabilidad.

**Criterios de aceptación**
- Puedo filtrar eventos por usuario, periodo, entidad o referencia cuando esos filtros estén disponibles.
- Cada evento muestra, como mínimo, usuario, fecha, operación y registro afectado.
- El registro de auditoría no puede modificarse desde las funciones ordinarias.
- Solo puedo consultar los datos permitidos por mi rol.

**Trazabilidad:** RF-030; RNF-011.

## 3. Restricciones del rol

- El administrador no aprueba propuestas de carga por el solo hecho de tener privilegios administrativos.
- No debe modificar ni eliminar evidencias históricas para alterar decisiones anteriores.
- La configuración de rangos y parámetros debe basarse en fuentes institucionales aprobadas.
- La separación entre administración y aprobación debe conservarse, salvo que el procedimiento formal de UPLA disponga otra cosa.

## 4. Fuera del alcance del actor

El administrador no registra la demanda académica ni realiza la asignación ordinaria de horas; estas actividades corresponden al ACT-02. Tampoco sustituye al responsable académico ni a la autoridad aprobadora.

## 5. Observaciones pendientes de validación

- Catálogo institucional de roles y permisos.
- Datos obligatorios para crear cuentas y política de recuperación de credenciales.
- Autoridad responsable de aprobar los parámetros de horas lectivas.
- Alcance de consulta de auditoría para el administrador.
