# Informe de Sprint 1 — Fundamentos, acceso y catálogos académicos

**Proyecto:** Sistema web de gestión de carga lectiva docente — Facultad de Medicina Humana, UPLA  
**Duración:** Semana 1 (5 días hábiles)  
**Sprint:** 1 de 4  
**Enfoque:** arquitectura base, autenticación, autorización, usuarios y catálogos  
**Stack:** React + TypeScript | NestJS + TypeScript | PostgreSQL | Prisma ORM

---

## 1. Objetivo del sprint

Implementar la base técnica y funcional del sistema para que los usuarios autorizados puedan autenticarse y trabajar con los catálogos académicos indispensables para planificar la carga lectiva.

Al cierre del sprint debe existir una aplicación integrada, con persistencia real, control de acceso en servidor, navegación por rol y operaciones CRUD controladas para periodos, docentes, asignaturas, ciclos, secciones y componentes.

## 2. Alcance funcional

| ID | Requerimiento | Resultado esperado |
|---|---|---|
| RF-001 | Autenticación y cierre de sesión | Inicio/cierre de sesión de cuentas activas |
| RF-002 | Autorización por roles y permisos | Acceso denegado por defecto y validado en backend |
| RF-003 | Administración de usuarios | Crear, editar, desactivar y asignar roles conservando historial |
| RF-004 | Periodos académicos | Registrar periodos con identificador, fechas y estado |
| RF-005 | Asignaturas | Registrar código, nombre, ciclo y horas teóricas/prácticas requeridas |
| RF-006 | Docentes | Registrar datos académicos mínimos y tipo de dedicación |
| RF-007 | Secciones | Registrar secciones por asignatura y periodo sin códigos duplicados |
| RF-008 | Componentes | Registrar por separado teoría y práctica con horas requeridas |

## 3. Actores y permisos a implementar

- **ACT-01 Administrador:** gestiona usuarios, roles y parámetros. No recibe permiso de aprobación académica implícito.
- **ACT-02 Operador:** administra catálogos académicos.
- **ACT-03 Revisor:** puede iniciar sesión y acceder únicamente a las vistas habilitadas; las funciones de revisión se completan en Sprint 4.
- **ACT-04 Aprobador:** puede iniciar sesión y acceder únicamente a las vistas habilitadas; la aprobación se completa en Sprint 4.
- **ACT-05 Docente:** puede iniciar sesión y acceder a su espacio; las funciones habilitadas se completan posteriormente.
- **ACT-06 Auditor/consulta:** acceso de lectura según permisos; auditoría funcional ampliada en Sprint 4.

La interfaz puede ocultar opciones no permitidas, pero la protección real debe ejecutarse en el backend. No basta con restringir rutas del frontend.

## 4. Actividades técnicas

### 4.1 Backend

1. Crear proyecto NestJS con módulos separados por dominio.
2. Configurar Prisma y PostgreSQL.
3. Definir configuración por ambiente y validación de variables.
4. Implementar módulos iniciales:
   - `auth`
   - `users`
   - `roles` / `permissions`
   - `periodos`
   - `docentes`
   - `asignaturas`
   - `ciclos`
   - `secciones`
   - `componentes`
5. Implementar DTO de entrada con validación y listas permitidas de campos.
6. Implementar autenticación y sesiones seguras.
7. Implementar guards/decorators de autorización y denegación por defecto.
8. Implementar migraciones y restricciones de base de datos.
9. Estandarizar respuestas, errores, paginación y filtros.
10. Documentar endpoints mediante OpenAPI/Swagger, sin exponer secretos.

### 4.2 Frontend

1. Crear aplicación React + TypeScript.
2. Definir estructura por módulos y componentes compartidos.
3. Implementar layout autenticado, navegación y rutas protegidas.
4. Construir pantalla de inicio de sesión y cierre de sesión.
5. Construir panel inicial según rol.
6. Implementar gestión de usuarios y asignación de roles.
7. Implementar formularios y listados de periodos, docentes, asignaturas, ciclos, secciones y componentes.
8. Implementar validaciones de formularios y mensajes de error.
9. Mostrar estados vacíos, carga, éxito y error.
10. No utilizar datos de rol del navegador como fuente de autorización.

### 4.3 Base de datos

Diseñar tablas iniciales en español y `snake_case`. Como mínimo:

- `usuarios`
- `roles`
- `permisos`
- `usuario_roles` o relación equivalente
- `rol_permisos`
- `periodos_academicos`
- `docentes`
- `asignaturas`
- `ciclos`
- `secciones`
- `componentes_seccion`

Aplicar claves primarias, foráneas, índices y restricciones `UNIQUE` donde corresponda. Las desactivaciones deben preservar historial; evitar borrado físico de registros que tengan referencias.

## 5. Plan diario

| Día | Actividades | Evidencia |
|---|---|---|
| 1 | Repositorios, estructura, ambientes, modelo de datos inicial, criterios de aceptación | Proyecto ejecutable y arquitectura acordada |
| 2 | PostgreSQL/Prisma, migraciones, autenticación y sesión | Login conectado a backend y BD |
| 3 | Roles/permisos, usuarios y layout frontend | Acceso diferenciado por permisos |
| 4 | CRUD de periodos, docentes y asignaturas | Catálogos persistidos |
| 5 | Ciclos, secciones, componentes, pruebas y demo | Flujo de catálogos validado |

## 6. Seguridad obligatoria

- Contraseñas almacenadas con hash robusto y sal; nunca texto plano.
- Sesión protegida mediante cookie `HttpOnly`, `Secure` y `SameSite` bajo HTTPS.
- No almacenar credenciales ni tokens de sesión en `localStorage` o `sessionStorage`.
- Rotación y expiración de sesión según política aprobada.
- Rate limiting en login y respuestas que no revelen si una cuenta existe.
- Validar estado activo de usuario en cada autenticación y revocar sesiones al desactivar cuenta.
- Verificar permisos en cada endpoint del backend.
- Ignorar campos privilegiados enviados por el cliente, como `role`, `isAdmin`, `userId` o `active`.
- DTO con allowlist y mapeo explícito; evitar mass assignment.
- CORS restringido a orígenes autorizados.
- Consultas parametrizadas mediante Prisma; no concatenar SQL no confiable.
- Registrar eventos de acceso y cambios administrativos sin guardar contraseñas, cookies ni tokens.

## 7. Pruebas del sprint

### 7.1 Pruebas funcionales

- Login correcto e incorrecto.
- Login de usuario desactivado.
- Cierre de sesión e intento de reutilizar sesión invalidada.
- CRUD de cada catálogo.
- Rechazo de códigos duplicados.
- Rechazo de fechas de periodo inconsistentes.
- Validación de campos obligatorios y tipos.
- Persistencia tras reiniciar la aplicación.

### 7.2 Pruebas de autorización y seguridad

- ACT-02 intenta crear o modificar usuarios: debe denegarse si no tiene permiso.
- ACT-06 intenta ejecutar una operación de escritura: debe responder `403`.
- Usuario modifica el rol en DevTools o en el JSON de una petición: no obtiene privilegios.
- Usuario consulta un recurso fuera de su ámbito: debe denegarse.
- Peticiones sin sesión o con sesión caducada: `401`.
- Intentos repetidos de login: aplicar limitación.
- Envío de propiedades no permitidas: rechazarlas o ignorarlas de forma segura.

### 7.3 Pruebas técnicas

- Pruebas unitarias de servicios y validadores.
- Pruebas de integración de controladores con base de datos de prueba.
- Pruebas de migración desde una base vacía.
- Lint, formato y compilación de frontend/backend.

## 8. Entregables

1. Repositorio backend NestJS inicializado y ejecutable.
2. Repositorio frontend React inicializado y ejecutable.
3. Base PostgreSQL y migraciones Prisma.
4. Módulo de autenticación y sesión.
5. Módulo de usuarios, roles y permisos.
6. CRUD de catálogos académicos.
7. Navegación inicial por rol.
8. Documentación de instalación y variables de entorno.
9. Evidencias de pruebas y demo del sprint.

## 9. Criterios de aceptación

- Un usuario activo puede autenticarse y cerrar sesión.
- Un usuario desactivado no puede iniciar sesión ni reutilizar sesiones existentes.
- Los permisos se validan en el servidor.
- No es posible elevar privilegios manipulando el navegador o el cuerpo de una petición.
- Los catálogos se crean, consultan, actualizan y desactivan según reglas.
- No se permiten duplicados en identificadores que deban ser únicos.
- La información persiste en PostgreSQL.
- Frontend y backend se ejecutan desde instrucciones documentadas.
- Las pruebas críticas de autenticación y autorización pasan.

## 10. Dependencias y decisiones por validar

- Estructura oficial de periodos y nomenclatura institucional.
- Campos mínimos de docentes y asignaturas.
- Catálogo de ciclos y secciones.
- Identificación institucional de usuarios y política de contraseñas.
- Confirmación de los seis roles y permisos.
- Política de sesión y MFA para perfiles privilegiados.

## 11. Riesgos y mitigación

| Riesgo | Mitigación |
|---|---|
| Catálogos incompletos | Definir plantillas y campos obligatorios con el responsable funcional |
| Cambios en roles | Mantener permisos configurables y registrar cambios |
| Integración tardía | Integrar frontend/backend diariamente |
| Datos duplicados | Restricciones únicas en base de datos, además de validación visual |
| Seguridad solo en frontend | Guards y autorización en todos los endpoints |

## 12. Definición de terminado

Sprint terminado cuando todos los criterios de aceptación se demuestran en un ambiente integrado, las pruebas críticas pasan, no existen defectos bloqueantes y el responsable funcional valida los catálogos base.
