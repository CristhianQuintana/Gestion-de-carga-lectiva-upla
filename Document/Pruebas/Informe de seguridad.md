INFORME INTEGRAL DE SEGURIDAD DE APLICACIÓN
Sistema Web de Gestión de Carga Lectiva Docente – Facultad de Medicina Humana, UPLA
Campo	Detalle
Sistema	Sistema Web de Gestión de Carga Lectiva Docente
Institución	Universidad Peruana Los Andes – Facultad de Medicina Humana
Documento	Informe de arquitectura, controles y medidas de seguridad
Versión	1.0
Estado	Propuesta técnica para validación institucional
Fecha	Noviembre de 2026
Arquitectura de referencia	Monolito modular + DDD + arquitectura hexagonal
Stack candidato	React + TypeScript, NestJS + TypeScript, PostgreSQL y Prisma
Referencia principal	OWASP ASVS 5.0.0
---
Control de cambios
Versión	Descripción
1.0	Primera propuesta integral de seguridad para autenticación, autorización, sesiones, módulos, API, datos, infraestructura, monitoreo y respuesta a incidentes.
1. Resumen ejecutivo
Este informe establece los controles de seguridad que deben diseñarse, implementarse y verificarse en el Sistema Web de Gestión de Carga Lectiva Docente de la Facultad de Medicina Humana de la Universidad Peruana Los Andes (UPLA).
El sistema manejará información institucional y operaciones sensibles: cuentas de usuario, roles, permisos, docentes, disponibilidad, perfiles, demanda académica, asignaciones, propuestas, versiones, revisiones, aprobaciones, reportes y evidencias. Un fallo de seguridad podría permitir que una persona consulte información no autorizada, modifique asignaciones, altere estados, suplante a un usuario o apruebe una versión sin atribución.
La prioridad arquitectónica es que el servidor sea la única autoridad para autenticar usuarios, determinar permisos y validar reglas de negocio. La interfaz React no es una frontera de seguridad. Todo lo que se ejecuta en el navegador puede inspeccionarse, modificarse o reproducirse: JavaScript, estado de React, HTML, botones, campos ocultos, parámetros, cabeceras y solicitudes HTTP.
Por tanto:
Cambiar `role: "ADMIN"` en DevTools no debe otorgar privilegios.
Mostrar una ruta administrativa no debe conceder acceso.
Modificar un identificador en una URL no debe permitir consultar registros ajenos.
Alterar el cuerpo de una petición no debe permitir cambiar el propietario, rol, estado o aprobación de un registro.
Ocultar botones no sustituye la autorización en el backend.
Un endpoint debe verificar permisos en cada solicitud, incluso si la pantalla ya fue validada.
Los cambios críticos deben validarse nuevamente en el servidor y persistirse mediante transacciones.
No existe seguridad absoluta ni un sistema “imposible de atacar”. El objetivo realista es reducir la superficie de ataque, aplicar defensa en profundidad, impedir accesos indebidos, detectar comportamientos anómalos, limitar el impacto de incidentes y demostrar controles mediante pruebas independientes.
1.1 Decisión central
Se recomienda una arquitectura de seguridad basada en:
Autenticación administrada en servidor.
Sesiones opacas en cookies `HttpOnly`, `Secure` y `SameSite`, preferentemente con patrón Backend for Frontend (BFF) o sesión de servidor.
Autorización RBAC con comprobaciones de contexto/propiedad, no basada en roles enviados por el navegador.
Denegación por defecto y mínimo privilegio.
Autorización en cada endpoint y operación de negocio.
Validación de entrada mediante DTO y listas permitidas.
Protección CSRF, XSS, inyección y abuso de API.
MFA para cuentas privilegiadas y operaciones de alto riesgo, sujeto a política institucional.
Auditoría protegida y monitoreo de eventos de seguridad.
Pruebas de seguridad continuas alineadas con OWASP ASVS 5.0.0.
La selección de autenticación debe confirmarse con TI de la UPLA. Si existe un proveedor institucional de identidad, debe evaluarse integración federada segura. Si no existe, se implementará autenticación propia siguiendo este documento.
---
2. Propósito y objetivos
2.1 Objetivo general
Definir los controles técnicos, arquitectónicos, operativos y de verificación necesarios para proteger el sistema contra accesos no autorizados, suplantación, escalamiento de privilegios, manipulación de solicitudes, exposición de información, alteración de datos y ataques a la aplicación web.
2.2 Objetivos específicos
Proteger el proceso de inicio y cierre de sesión.
Evitar la suplantación y el secuestro de sesiones.
Impedir que un usuario modifique su rol desde el navegador.
Aplicar autorización centralizada en backend.
Proteger cada módulo y endpoint según el permiso requerido.
Evitar acceso horizontal a información de otros usuarios o periodos.
Proteger las operaciones de asignación, revisión y aprobación.
Validar y sanear entradas sin confiar en el cliente.
Proteger datos personales, credenciales, documentos y evidencias.
Prevenir ataques web comunes y abuso automatizado.
Registrar y detectar actividades anómalas.
Establecer controles de infraestructura, despliegue y recuperación.
Definir pruebas de seguridad y criterios de liberación.
2.3 Principio fundamental
> Todo dato enviado por el navegador se considera no confiable. Toda decisión de autorización y toda regla de negocio crítica se valida en el servidor.
---
3. Alcance de seguridad
3.1 Componentes protegidos
Componente	Activos que deben protegerse
Login	Usuario, contraseña, MFA, recuperación, mensajes de autenticación
Sesiones	Identificadores de sesión, expiración, revocación, dispositivo
Panel de administrador	Usuarios, roles, permisos, configuración
Panel del operador	Catálogos, demanda, disponibilidad, propuestas
Panel del revisor	Versiones, observaciones y dictámenes
Panel de autoridad aprobadora	Decisiones de aprobación y rechazo
Panel docente	Información y disponibilidad propia, si se habilita
Panel de consulta/auditor	Reportes y evidencias autorizadas
API REST	Endpoints, parámetros, cabeceras y cuerpos
PostgreSQL	Datos académicos, usuarios, historial y auditoría
Archivos	Evidencias, documentos y exportaciones
Infraestructura	Servidores, contenedores, red, secretos y respaldos
CI/CD	Código fuente, dependencias, artefactos y credenciales
3.2 Fuera de alcance
Este documento no reemplaza:
Las políticas de seguridad institucionales de la UPLA.
La evaluación legal de privacidad y tratamiento de datos.
El plan de continuidad institucional.
La política oficial de clasificación y retención documental.
Una auditoría externa o prueba de penetración independiente.
---
4. Modelo de amenazas
4.1 Actores de amenaza
Usuario legítimo que intenta acceder a funciones no autorizadas.
Usuario con cuenta comprometida.
Atacante externo sin credenciales.
Atacante que obtiene credenciales mediante phishing o reutilización.
Atacante que manipula peticiones desde DevTools, proxy o scripts.
Atacante que explota una vulnerabilidad del navegador o de una dependencia.
Usuario interno con privilegios excesivos o comportamiento malicioso.
Atacante que obtiene acceso a respaldos, logs o secretos.
Atacante que abusa de una cuenta privilegiada.
4.2 Activos críticos
Credenciales.
Sesiones activas.
Roles y permisos.
Datos de docentes.
Disponibilidad y perfiles.
Demanda académica.
Asignaciones y horarios.
Versiones de propuestas.
Dictámenes y aprobaciones.
Evidencias y documentos.
Registros de auditoría.
Secretos, claves y respaldos.
4.3 Amenazas y controles
Amenaza	Ejemplo	Control principal
Escalamiento vertical	Operador intenta actuar como administrador	Permisos verificados en backend y denegación por defecto
Escalamiento horizontal / BOLA	Cambia `/docentes/15` por `/docentes/16`	Comprobación de permiso y alcance sobre cada objeto
Manipulación de rol	Cambia `role` en React o en JSON	El rol se obtiene de datos confiables del servidor
Mass assignment	Envía `isAdmin: true` o `approved: true`	DTO de lista permitida y asignación explícita
IDOR/BOLA	Accede a propuesta de otro periodo	Autorización por recurso, periodo y contexto
CSRF	Navegador envía una operación usando sesión activa	Token CSRF, SameSite y validación de origen
XSS	Inyecta script en observaciones	Codificación de salida, sanitización contextual y CSP
SQL injection	Manipula filtros o parámetros	Consultas parametrizadas y validación
Credential stuffing	Prueba contraseñas filtradas	MFA, limitación de intentos y detección
Fuerza bruta	Prueba repetida de contraseñas	Rate limiting, monitoreo y respuestas uniformes
Session hijacking	Roba cookie de sesión	HTTPS, HttpOnly, Secure, expiración y revocación
Replay	Repite solicitud de aprobación	Control de estado, idempotencia y reautorización
Clickjacking	Inserta el panel en un iframe	`frame-ancestors` y `X-Frame-Options`
Subida maliciosa	Carga archivo ejecutable como evidencia	Lista permitida, inspección, almacenamiento aislado
Exposición de secretos	Token en localStorage o logs	Cookies seguras y redacción de logs
Abuso de exportación	Descarga masiva de información	Permisos, límites, auditoría y minimización
Alteración de historial	Modifica una versión aprobada	Inmutabilidad lógica, auditoría y restricciones
DoS de aplicación	Solicitudes o reportes costosos	Límites, cuotas, timeouts y monitoreo
---
5. Arquitectura de seguridad
5.1 Capas de defensa
```mermaid
flowchart TB
    USER["Usuario / Navegador"]
    EDGE["Capa perimetral<br/>TLS, WAF si existe, rate limiting"]
    WEB["Frontend React<br/>UX y validaciones no confiables"]
    API["API NestJS<br/>Autenticación y validación"]
    AUTHZ["Autorización<br/>RBAC + contexto del recurso"]
    APP["Casos de uso<br/>Reglas y transacciones"]
    DOMAIN["Dominio<br/>Invariantes académicas"]
    DATA["Persistencia<br/>Prisma + PostgreSQL"]
    AUDIT["Auditoría y monitoreo"]
    SECRETS["Gestión de secretos"]
    BACKUP["Respaldos cifrados"]

    USER --> EDGE
    EDGE --> WEB
    EDGE --> API
    API --> AUTHZ
    AUTHZ --> APP
    APP --> DOMAIN
    APP --> DATA
    API --> AUDIT
    APP --> AUDIT
    DATA --> BACKUP
    API --> SECRETS
```
5.2 Fronteras de confianza
El navegador es una zona no confiable.
La red pública es una zona no confiable.
El proxy inverso es una frontera controlada.
La API autentica y autoriza.
El dominio aplica reglas de negocio.
La base de datos acepta conexiones únicamente desde componentes autorizados.
Los logs y respaldos son activos sensibles, no repositorios públicos.
5.3 Principios obligatorios
Denegar por defecto.
Mínimo privilegio.
Verificar cada solicitud.
Verificar cada objeto consultado o modificado.
Separar autenticación de autorización.
No confiar en datos de rol enviados por cliente.
No confiar en controles visuales.
No confiar en identificadores difíciles de adivinar como mecanismo de autorización.
Revalidar operaciones sensibles al momento de persistir.
Mantener controles independientes en varias capas.
---
6. Seguridad del login
6.1 Diseño recomendado
El login debe operar exclusivamente mediante HTTPS y enviar credenciales a un endpoint backend. La aplicación no debe decidir si el usuario está autenticado por una variable local ni por un objeto de usuario editable.
Flujo:
```mermaid
sequenceDiagram
    actor Usuario
    participant Browser as Navegador
    participant API as Backend NestJS
    participant Auth as Servicio de autenticación
    participant DB as PostgreSQL
    Usuario->>Browser: Introduce credenciales
    Browser->>API: POST /api/v1/auth/login
    API->>Auth: Validar solicitud y límites
    Auth->>DB: Buscar cuenta y hash
    DB-->>Auth: Cuenta y estado
    Auth->>Auth: Verificar contraseña y MFA si aplica
    Auth->>DB: Crear sesión segura
    DB-->>Auth: Sesión persistida
    Auth-->>API: Identidad autenticada
    API-->>Browser: Set-Cookie HttpOnly Secure
    Browser-->>Usuario: Acceso al panel permitido
```
6.2 Controles del formulario
El formulario debe utilizar HTTPS.
No incluir credenciales en URL, query string ni fragmentos.
No imprimir contraseña en consola.
No guardar contraseña en `localStorage`, `sessionStorage`, IndexedDB ni estado persistente.
No conservar contraseña después del envío.
No autocompletar datos sensibles en dispositivos compartidos salvo política explícita.
Usar campos semánticos y `autocomplete` apropiado.
Aplicar protección CSRF según el mecanismo de sesión.
No revelar si el usuario existe.
No confiar en validación frontend: repetirla en backend.
Evitar que el login permita redirecciones abiertas.
6.3 Contraseñas
Si se utiliza autenticación propia:
Almacenar únicamente hashes de contraseña, nunca texto plano ni cifrado reversible.
Utilizar Argon2id con parámetros actuales y calibrados en la infraestructura; si no está disponible, evaluar scrypt o bcrypt con coste adecuado.
Usar una biblioteca mantenida, no implementar algoritmos propios.
Generar salt único por contraseña mediante la biblioteca.
Evaluar pepper almacenado fuera de la base de datos, en un gestor de secretos.
Permitir contraseñas largas y frases de contraseña.
Evitar reglas arbitrarias que obliguen a patrones previsibles.
Rechazar contraseñas comunes o comprometidas mediante listas adecuadas, sin enviar contraseñas a servicios externos sin evaluación de privacidad.
No exigir cambios periódicos sin motivo de riesgo; forzar cambio ante compromiso o recuperación.
No utilizar preguntas de seguridad como único mecanismo de recuperación.
No registrar contraseñas en logs, trazas ni telemetría.
La política de longitud, bloqueo y recuperación debe aprobarse con TI.
6.4 Fuerza bruta y credential stuffing
Aplicar rate limiting por cuenta y origen, con cuidado para no permitir denegación de servicio dirigida a una víctima.
Aplicar retrasos progresivos o desafíos adicionales según riesgo.
Detectar patrones de intentos distribuidos.
No depender únicamente de bloqueo permanente de cuenta.
Registrar intentos fallidos y bloqueos.
Alertar sobre actividad anómala.
Evaluar MFA para todos los administradores y usuarios con privilegios de aprobación.
Utilizar respuestas genéricas para usuario inexistente y contraseña incorrecta.
Limitar solicitudes de recuperación de contraseña.
Evitar que el endpoint de login sea usado para enumerar cuentas.
6.5 MFA
Se recomienda MFA obligatorio para:
Administradores.
Autoridades aprobadoras.
Cuentas con capacidad de asignar roles o permisos.
Cuentas con acceso a datos sensibles o exportación masiva.
Para otros usuarios, su obligatoriedad debe decidirse según riesgo y política institucional.
Preferencia de factores:
Passkeys / WebAuthn o autenticadores resistentes al phishing cuando sea viable.
Aplicación TOTP como alternativa.
SMS solo como último recurso, por sus riesgos de SIM swapping e interceptación.
No considerar el correo electrónico como factor fuerte por defecto si depende de la misma cuenta comprometida.
6.6 Recuperación de contraseña
Responder de forma genérica, sin confirmar si la cuenta existe.
Generar token aleatorio criptográficamente seguro.
Asociar el token a una sola cuenta y propósito.
Guardar hash del token, no el valor en claro.
Establecer expiración breve y uso único.
Invalidar tokens anteriores al generar uno nuevo, según política.
No cambiar contraseña mediante GET.
No iniciar sesión automáticamente tras el restablecimiento sin política definida.
Invalidar sesiones existentes después de cambio o recuperación.
Enviar notificación de seguridad.
Registrar el evento.
No utilizar preguntas personales débiles.
6.7 Respuestas del login
Los mensajes visibles deben evitar enumeración:
“No se pudo iniciar sesión con los datos proporcionados.”
“No fue posible completar la autenticación. Verifique los datos o contacte al soporte.”
No responder “el usuario no existe” o “la contraseña es incorrecta” de forma diferenciada.
---
7. Gestión de sesiones y cookies
7.1 Recomendación
Para la aplicación web React + NestJS se recomienda una sesión administrada en servidor y transportada mediante cookie segura. Este enfoque evita exponer tokens portadores a JavaScript del navegador.
Cookie de sesión recomendada en producción:
```http
Set-Cookie: __Host-upla_session=<valor-aleatorio>;
  Path=/;
  Secure;
  HttpOnly;
  SameSite=Lax
```
La configuración real debe emitirse como una única cabecera válida. El prefijo `__Host-` exige `Secure`, `Path=/` y ausencia de atributo `Domain`.
7.2 Reglas de sesión
Token aleatorio generado con CSPRNG.
Entropía suficiente; objetivo recomendado: al menos 128 bits.
Token sin datos personales ni rol embebido.
Rotar identificador después de autenticación y cambios de privilegio.
Guardar en servidor estado de sesión, usuario, expiración y revocación.
Guardar hash/verificador del token cuando el diseño lo permita.
Establecer expiración por inactividad y expiración absoluta.
Revocar sesión al cerrar sesión.
Revocar sesiones ante cambio de contraseña o sospecha de compromiso.
Revocar sesiones cuando se desactiva una cuenta.
No aceptar identificadores de sesión por URL.
No guardar tokens de autenticación en `localStorage` ni `sessionStorage`.
No escribir cookies de sesión desde JavaScript.
No incluir cookies en logs.
7.3 Tiempo de sesión
Los tiempos deben determinarse mediante análisis de riesgo y política institucional. Como punto de partida para discutir:
Tiempo de inactividad para perfiles ordinarios.
Tiempo más corto o reautenticación para perfiles privilegiados.
Expiración absoluta independientemente de actividad.
Reautenticación para cambio de contraseña, correo, roles, permisos, aprobación o exportación sensible.
No establecer un tiempo universal sin validar la operativa de la Facultad.
7.4 Cierre de sesión
Endpoint backend que invalida la sesión.
Eliminar cookie mediante atributos compatibles.
No limitar el cierre al borrado de estado React.
Invalidar sesión en almacenamiento servidor.
No confiar en cierre de pestaña o evento `beforeunload`.
Ofrecer cierre remoto de sesiones si la política lo requiere.
Registrar cierre manual, expiración y revocación.
7.5 Sesiones concurrentes
Definir institucionalmente si se permiten varias sesiones. En cualquier caso:
Mostrar sesiones activas a usuarios privilegiados cuando sea viable.
Permitir revocar sesiones.
Registrar fecha, dispositivo aproximado y actividad.
Alertar sobre eventos de riesgo.
No usar IP o User-Agent como única prueba de identidad: pueden cambiar o falsificarse.
---
8. El problema central: manipulación desde DevTools e inspección
8.1 Qué puede modificar un usuario
Un usuario puede alterar:
`localStorage`.
`sessionStorage`.
Variables de React.
Estado de componentes.
HTML y atributos DOM.
Botones ocultos.
Rutas del frontend.
Parámetros de URL.
Cuerpos JSON.
Cabeceras HTTP.
Identificadores de registros.
Campos como `role`, `userId`, `isAdmin`, `approved`, `status` o `ownerId`.
Solicitudes mediante DevTools, cURL, Postman o un proxy interceptador.
El backend debe asumir que estas modificaciones ocurrirán.
8.2 Ejemplo de ataque
Un atacante puede intentar enviar:
```http
PATCH /api/v1/users/25
Content-Type: application/json
Cookie: __Host-upla_session=<sesion-valida>

{
  "displayName": "Usuario",
  "role": "ADMIN",
  "isAdmin": true
}
```
Comportamiento requerido: el backend debe ignorar o rechazar campos privilegiados no permitidos. El endpoint de perfil solo debe permitir modificar los campos expresamente autorizados. La modificación de roles debe estar en un caso de uso separado, con permiso administrativo específico, MFA/reautenticación cuando corresponda y auditoría.
8.3 Reglas obligatorias
Nunca aceptar el rol desde el frontend como autoridad.
Nunca aceptar `isAdmin` o `isSuperuser` desde el cliente.
Nunca aceptar `ownerId` para decidir propiedad de un recurso.
Nunca aceptar `approved=true` para aprobar una propuesta.
Nunca aceptar `status` libre para cambiar estados protegidos.
Obtener identidad desde la sesión validada en servidor.
Consultar roles y permisos desde almacenamiento confiable o caché invalidable.
Verificar autorización en cada endpoint.
Verificar alcance del usuario sobre cada recurso.
Validar transiciones de estado en el dominio.
Usar DTO con campos permitidos y asignación explícita.
Aplicar transacciones y restricciones de base de datos.
Registrar intentos de modificación privilegiada.
Probar ataques manipulando peticiones reales, no solo la interfaz.
8.4 El frontend no es una frontera de seguridad
El frontend puede ocultar menús y botones para mejorar la experiencia, pero el backend debe devolver `403 Forbidden` cuando un usuario autenticado no tiene permiso, o `404 Not Found` cuando la política de no revelar existencia del recurso lo requiera.
Cambiar una variable como:
```javascript
localStorage.setItem("role", "ADMIN");
```
no debe cambiar ningún permiso real. Si el backend acepta esa modificación, existe una vulnerabilidad crítica de autorización.
---
9. Autorización RBAC + contexto del recurso
9.1 Modelo recomendado
Utilizar RBAC (Role-Based Access Control) para asignar permisos a roles, complementado con verificaciones contextuales para determinar si el usuario puede operar sobre un recurso concreto.
No basta con verificar que alguien tenga el rol `OPERADOR`. Debe verificarse si puede modificar esa propuesta, en ese periodo, en ese estado y dentro de su ámbito autorizado.
9.2 Roles candidatos
Rol	Capacidades generales	Restricciones
ADMINISTRADOR	Administrar cuentas, roles y parámetros autorizados	No obtiene automáticamente atribución académica de aprobación
OPERADOR	Gestionar catálogos, demanda y propuestas	No puede aprobar ni asignarse permisos
REVISOR	Revisar versiones y emitir dictámenes	No modifica directamente una versión enviada ni se autoatribuye aprobación
APROBADOR	Aprobar o rechazar versiones revisadas	Solo versiones y periodos de su competencia
DOCENTE	Consultar información propia y funciones habilitadas	No accede a datos de otros docentes
AUDITOR/CONSULTA	Consultar información y evidencias autorizadas	Sin operaciones de escritura
La matriz definitiva debe aprobarse por la UPLA.
9.3 Permisos granulares
Ejemplos:
```text
usuarios.consultar
usuarios.crear
usuarios.editar
usuarios.desactivar
roles.consultar
roles.asignar
permisos.administrar

periodos.consultar
periodos.crear
periodos.editar

asignaturas.consultar
asignaturas.gestionar
docentes.consultar
docentes.gestionar
secciones.gestionar

demanda.consultar
demanda.registrar
demanda.editar

disponibilidad.consultar
disponibilidad.registrar
perfiles.consultar
perfiles.gestionar

reglas_carga.consultar
reglas_carga.gestionar

propuestas.consultar
propuestas.crear
propuestas.editar
propuestas.enviar_revision

revisiones.consultar
revisiones.dictaminar
revisiones.devolver

aprobaciones.consultar
aprobaciones.aprobar
aprobaciones.rechazar

reportes.consultar
reportes.exportar
auditoria.consultar
```
9.4 Matriz de autorización inicial
La matriz es ilustrativa y debe aprobarse antes de producción.
Operación	Admin	Operador	Revisor	Aprobador	Docente	Auditor
Gestionar usuarios	Sí	No	No	No	No	No
Asignar roles	Sí, controlado	No	No	No	No	No
Gestionar catálogos	Según delegación	Sí	Consulta	Consulta	No	Consulta
Registrar demanda	Según delegación	Sí	Consulta	Consulta	No	Consulta
Registrar disponibilidad	Según política	Sí	Consulta	Consulta	Propia, si se habilita	Consulta
Crear propuesta	Según delegación	Sí	No	No	No	No
Editar borrador	Según delegación	Sí	No	No	No	No
Enviar a revisión	Según delegación	Sí	No	No	No	No
Dictaminar	No por defecto	No	Sí	Consulta	No	Consulta
Aprobar/rechazar	No por defecto	No	No	Sí	No	Consulta
Consultar reportes	Según permiso	Sí	Sí	Sí	Propios, si aplica	Sí
Consultar auditoría	Restringido	No	No	No	No	Sí, autorizado
No se debe asumir que el administrador técnico puede aprobar una carga lectiva. La separación de funciones debe preservarse.
9.5 Verificación en backend
Cada endpoint debe declarar el permiso requerido y el backend debe comprobarlo. Además, las operaciones sobre objetos deben verificar contexto:
```text
usuario autenticado
    ├── cuenta activa
    ├── sesión válida
    ├── permiso requerido
    ├── ámbito/periodo permitido
    ├── propiedad o relación con el recurso
    ├── estado del recurso permite la acción
    └── reglas del dominio satisfechas
```
9.6 Prevención de BOLA/IDOR
Para cada identificador recibido:
No asumir que conocer el ID concede acceso.
Consultar el recurso dentro del ámbito permitido.
Verificar relación del usuario con el recurso.
No confiar en `userId` enviado en body.
Evitar consultas globales antes de aplicar autorización.
Probar identificadores válidos, inexistentes y pertenecientes a otros ámbitos.
Usar respuestas 403 o 404 según política de exposición.
Registrar intentos sospechosos.
---
10. Seguridad por panel y módulo
10.1 Panel del administrador
Controles:
MFA obligatorio recomendado.
Reautenticación para asignar roles, cambiar permisos y desactivar cuentas.
Separación entre administración técnica y aprobación académica.
Prohibir autoasignación de privilegios superiores.
Prohibir que un administrador modifique su propio rol sin flujo especial y doble control.
Registrar actor, objetivo, valores anteriores y nuevos.
Notificar cambios de privilegio.
Limitar exportaciones y consultas masivas.
Revisar periódicamente cuentas privilegiadas.
No mostrar secretos ni hashes de contraseñas.
Proteger endpoints de administración con permisos específicos.
Exigir justificación para operaciones extraordinarias cuando la política lo requiera.
10.2 Panel del operador
Controles:
Acceso solo a módulos asignados.
Restricción por periodo académico o ámbito autorizado.
No puede cambiar roles ni permisos.
No puede aprobar.
No puede modificar versiones bloqueadas.
Validación de cada registro en backend.
Auditoría de altas, cambios y eliminaciones lógicas.
Protección frente a manipulación de `docenteId`, `periodoId`, `propuestaId` y `estado`.
Confirmación para operaciones masivas.
Límites de importación y exportación.
10.3 Panel del revisor
Controles:
Acceso únicamente a versiones asignadas o dentro de su competencia.
Solo puede dictaminar estados permitidos.
No puede alterar las asignaciones directamente si la versión está en revisión.
Observaciones validadas y codificadas al mostrarse.
Dictamen asociado a versión inmutable.
No puede aprobar si su rol no incluye esa atribución.
No debe modificar ni eliminar su propio historial de revisión.
Registrar fecha, actor y resultado.
10.4 Panel de autoridad aprobadora
Controles:
MFA obligatorio recomendado.
Reautenticación para aprobar o rechazar.
Mostrar claramente periodo, versión, resumen y estado de revisión.
No aceptar aprobación desde un campo `approved` enviado por cliente.
Backend verifica que la versión sea la exacta y esté en estado elegible.
Verificar dictamen requerido.
Evitar doble aprobación concurrente.
Registrar decisión, actor, fecha y motivo cuando aplique.
Notificar decisión.
Proteger la versión aprobada contra modificaciones directas.
Rechazar solicitudes repetidas o fuera de secuencia.
10.5 Panel docente
Si se habilita:
Solo consulta de información propia.
La identidad del docente se obtiene de la relación usuario-docente en servidor.
No aceptar `docenteId` arbitrario como filtro suficiente.
Disponibilidad editable solo dentro de periodos y plazos autorizados.
No permitir que un docente modifique asignaciones oficiales.
No mostrar información de otros docentes.
Registrar cambios de disponibilidad.
Aplicar reautenticación para datos de cuenta sensibles.
10.6 Panel de auditoría/consulta
Solo lectura.
Permisos específicos por categoría de información.
Enmascarar datos personales que no sean necesarios.
Exportaciones restringidas y auditadas.
No permitir editar ni borrar evidencia.
Consultas masivas sujetas a límites.
Registrar búsquedas y descargas sensibles.
---
11. Protección de propuestas, asignaciones y aprobaciones
Esta es una de las áreas de mayor criticidad.
11.1 Integridad de propuestas
Cada propuesta tiene identificador y propietario lógico.
Cada versión tiene número o identificador único dentro de la propuesta.
Cada asignación pertenece a una versión específica.
Las versiones enviadas a revisión deben quedar protegidas contra edición, conforme al flujo aprobado.
La aprobación referencia la versión exacta.
Las versiones anteriores no se sobrescriben.
Los cambios generan una nueva versión cuando así lo determine el procedimiento.
Los datos críticos deben persistirse con transacciones.
11.2 Protección de estados
No permitir que el cliente envíe libremente:
```json
{
  "status": "APPROVED",
  "approved": true,
  "reviewed": true
}
```
El estado se modifica exclusivamente mediante casos de uso explícitos, por ejemplo:
`EnviarVersionARevision`.
`RegistrarDictamen`.
`DevolverVersion`.
`AprobarVersion`.
`RechazarVersion`.
Cada caso de uso debe validar actor, permiso, estado actual, precondiciones y reglas de dominio.
11.3 Aprobación segura
Antes de aprobar:
Validar sesión activa.
Validar MFA/reautenticación según política.
Validar permiso `aprobaciones.aprobar`.
Cargar la versión desde base de datos.
Verificar ámbito y competencia del aprobador.
Verificar estado actual.
Verificar dictamen conforme requerido.
Verificar que la versión no haya cambiado desde la consulta.
Ejecutar transición dentro de transacción.
Registrar aprobación y auditoría.
Invalidar o impedir solicitudes duplicadas.
11.4 Concurrencia y replay
Utilizar control de versión/optimistic locking o estrategia equivalente.
Comprobar estado dentro de la transacción.
Utilizar claves de idempotencia donde una repetición pueda duplicar efectos.
Rechazar transición repetida.
No confiar en que deshabilitar el botón impide doble envío.
Registrar solicitudes duplicadas o contradictorias.
11.5 Separación de funciones
Cuando sea posible, impedir que la misma persona prepare, revise y apruebe una propuesta sin una excepción institucional explícita. La separación debe aplicarse en backend, no solo en la interfaz.
---
12. Seguridad de API REST y backend NestJS
12.1 Controles globales
Prefijo y versionado `/api/v1`.
HTTPS obligatorio.
Autenticación aplicada a rutas privadas.
Guards de autorización.
Validación global de DTO.
Rechazar propiedades no permitidas.
Serializar respuestas mediante DTO explícitos.
Manejo centralizado de errores.
Rate limiting.
CORS restrictivo.
Protección CSRF para autenticación basada en cookies.
Cabeceras de seguridad.
Logging sin secretos.
Timeouts.
Límites de tamaño de body.
Paginación y límites de consultas.
Validación de tipos y rangos.
12.2 DTO y Mass Assignment
Usar DTO de entrada con allowlist. Rechazar campos desconocidos cuando sea viable y asignar propiedades de forma explícita.
No hacer:
```typescript
Object.assign(entity, request.body);
```
No hacer:
```typescript
await prisma.user.update({
  where: { id },
  data: request.body
});
```
Patrón recomendado:
```typescript
const input = {
  nombre: dto.nombre,
  correo: dto.correo,
  telefono: dto.telefono,
};

await userRepository.updateEditableProfile(userId, input);
```
Los nombres son ilustrativos. Los campos permitidos deben definirse por caso de uso.
12.3 Validación de parámetros
Validar UUID/IDs y formatos.
Limitar longitud.
Limitar rangos numéricos.
Validar fechas y zonas horarias.
No concatenar SQL con filtros del usuario.
Usar allowlist para campos de ordenamiento.
Limitar tamaño de arrays y lotes.
Rechazar JSON excesivamente profundo o grande.
Evitar regex costosas susceptibles a ReDoS.
Validar archivos y MIME real.
12.4 Respuestas HTTP
`400`: solicitud inválida.
`401`: no autenticado.
`403`: autenticado sin permiso.
`404`: recurso no encontrado o no revelable según política.
`409`: conflicto de estado, versión o concurrencia.
`413`: contenido demasiado grande.
`422`: regla de negocio o validación semántica, si el contrato lo define.
`429`: límite de solicitudes excedido.
`500`: error interno sin detalles técnicos expuestos.
Nunca devolver stack traces, consultas SQL, variables de entorno o detalles internos al cliente en producción.
12.5 CORS
Permitir solo orígenes explícitos.
No combinar `Access-Control-Allow-Origin: *` con credenciales.
Permitir únicamente métodos y cabeceras necesarios.
No reflejar dinámicamente cualquier `Origin`.
Mantener lista por ambiente.
Recordar que CORS no sustituye autenticación, autorización ni CSRF.
12.6 Rate limiting
Aplicar límites diferenciados a:
Login.
Recuperación de contraseña.
MFA.
Búsquedas.
Exportaciones.
Endpoints de administración.
Operaciones de escritura.
Generación de reportes.
Combinar límites por cuenta, sesión, IP y comportamiento. Detrás de proxy, confiar en cabeceras de IP reenviadas solo si el proxy está configurado como confiable.
---
13. Protección CSRF, XSS, inyección y otras amenazas web
13.1 CSRF
Si se utilizan cookies de sesión:
Implementar token CSRF sincronizado o patrón double-submit correctamente diseñado.
Validar `Origin` y/o `Referer` en operaciones sensibles cuando corresponda.
Configurar `SameSite=Lax` o `Strict` según compatibilidad.
No permitir mutaciones mediante GET.
No asumir que `SameSite` por sí solo elimina todo riesgo.
Proteger login y operaciones autenticadas contra login CSRF y CSRF según el flujo.
Probar formularios y peticiones JSON desde orígenes externos.
13.2 XSS
Escapar salida de acuerdo con el contexto HTML, atributo, URL o JavaScript.
Evitar `dangerouslySetInnerHTML`.
Si se necesita HTML enriquecido, sanitizar con biblioteca mantenida y allowlist estricta.
No insertar datos de usuario en scripts.
Configurar Content Security Policy.
Evitar scripts inline; utilizar nonces o hashes si son necesarios.
Aplicar `HttpOnly` a cookie de sesión.
No guardar tokens en almacenamiento accesible por JavaScript.
Validar observaciones, nombres, descripciones y documentos.
Probar XSS almacenado, reflejado y DOM-based.
13.3 SQL injection
Utilizar Prisma con consultas parametrizadas.
No construir SQL mediante concatenación de entradas.
Para SQL raw, utilizar parámetros seguros.
Restringir filtros y ordenamientos a columnas permitidas.
Ejecutar la aplicación con usuario de DB de privilegios mínimos.
Probar entradas de inyección en todos los campos de búsqueda.
13.4 SSRF
Si se incorpora descarga de URL, importación remota o integración HTTP:
No permitir URLs arbitrarias del usuario.
Aplicar allowlist de destinos.
Bloquear IP privadas, loopback, link-local y metadata endpoints, con validación DNS y contra rebinding.
Limitar redirecciones.
Restringir protocolos.
Definir timeouts y tamaño máximo.
Egresos de red restringidos desde contenedores.
13.5 Clickjacking
Configurar CSP `frame-ancestors 'none'` o una allowlist explícita.
Añadir `X-Frame-Options: DENY` como compatibilidad cuando aplique.
No permitir que sitios externos incrusten el panel sin necesidad.
13.6 Open redirect
No redirigir a URL arbitraria recibida del cliente.
Utilizar destinos internos permitidos o identificadores de ruta.
Validar callbacks y return URLs.
13.7 HTTP request smuggling y cabeceras
Mantener proxy y servidor actualizados.
Evitar configuraciones ambiguas de `Content-Length` y `Transfer-Encoding`.
No duplicar cabeceras sensibles.
Restringir tamaños y timeouts.
Validar configuración de proxy y backend.
---
14. Cabeceras HTTP y transporte
14.1 HTTPS/TLS
Redirigir HTTP a HTTPS.
No transmitir credenciales ni cookies por HTTP.
Utilizar certificados válidos.
Mantener TLS moderno y suites criptográficas soportadas.
Habilitar HSTS tras confirmar dominio y subdominios.
No mezclar contenido HTTP en páginas HTTPS.
Renovar certificados automáticamente o mediante proceso controlado.
Proteger claves privadas de certificados.
14.2 Cabeceras recomendadas
La política final debe probarse con el frontend y los servicios desplegados.
```http
Strict-Transport-Security: max-age=31536000; includeSubDomains
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
X-Frame-Options: DENY
Content-Security-Policy: default-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'
Permissions-Policy: camera=(), microphone=(), geolocation=()
```
La CSP debe completarse según recursos reales, evitando comodines y `unsafe-inline` cuando sea viable. No copiar una CSP de ejemplo sin probar fuentes, estilos, imágenes, scripts y conexiones requeridas.
14.3 Cookies
`Secure`.
`HttpOnly`.
`SameSite=Lax` o `Strict`.
`Path=/` cuando se use prefijo `__Host-`.
Sin `Domain` para cookie `__Host-`.
Nombre no predecible no sustituye aleatoriedad del valor.
No incluir PII ni roles.
Expiración controlada desde servidor.
---
15. Seguridad de base de datos PostgreSQL
15.1 Acceso
PostgreSQL no debe estar expuesto directamente a internet.
Aceptar conexiones solo desde backend y administración autorizada.
Usar cuentas distintas para aplicación, migraciones y administración.
La cuenta de ejecución no debe ser superusuario ni propietaria de toda la base si no es necesario.
Restringir permisos por esquema y tabla.
Utilizar TLS para conexiones cuando la topología lo requiera.
Rotar credenciales.
Restringir acceso administrativo.
Registrar conexiones y eventos relevantes.
15.2 Integridad
Claves foráneas.
Restricciones `UNIQUE`, `CHECK` y `NOT NULL`.
Transacciones.
Control de concurrencia.
Restricciones para evitar estados inválidos.
No confiar únicamente en validación de aplicación.
Proteger historial de versiones y decisiones.
15.3 Datos sensibles
Clasificar datos personales y académicos.
Minimizar datos almacenados.
Cifrar discos y respaldos.
Evaluar cifrado de campos específicos si el riesgo lo exige.
Gestionar claves fuera de la base de datos.
Evitar datos sensibles en logs.
Restringir consultas masivas.
15.4 Auditoría de base de datos
Registrar operaciones críticas desde la aplicación.
Evaluar logs de PostgreSQL para operaciones administrativas.
Proteger logs contra alteración.
Separar credenciales de lectura y escritura cuando sea apropiado.
No dar a usuarios de aplicación permiso para borrar auditoría.
---
16. Seguridad de archivos y exportaciones
16.1 Subida de documentos
Si se habilitan evidencias y adjuntos:
Lista permitida de extensiones y tipos.
Validar MIME real y firma del archivo.
Límites de tamaño y cantidad.
Nombre interno generado por servidor.
Almacenamiento fuera del directorio público.
Desactivar ejecución de archivos.
Escaneo antimalware cuando esté disponible.
Control de autorización al descargar.
Registro de carga, descarga y eliminación lógica.
Cifrado en reposo según clasificación.
Política de retención.
Evitar rutas construidas con nombres enviados por usuario.
16.2 Descarga
Verificar permiso sobre el documento y el recurso padre.
No utilizar URL pública permanente para documentos sensibles.
Usar descargas autenticadas o enlaces firmados de corta duración.
No filtrar nombres físicos ni rutas internas.
Añadir cabeceras de descarga seguras.
Registrar exportaciones sensibles.
16.3 Exportaciones CSV y PDF
Verificar permiso `reportes.exportar`.
Aplicar los mismos filtros de alcance que en pantalla.
Limitar tamaño y frecuencia.
Registrar quién exportó, cuándo y qué tipo de información.
Evitar que CSV interprete celdas maliciosas como fórmulas: neutralizar valores que comiencen con caracteres de fórmula, conforme a la biblioteca y formato.
No incluir campos internos ni secretos.
Proteger archivos temporales y eliminarlos según política.
---
17. Seguridad de arquitectura y código
17.1 Dominio y capas
El dominio no debe depender de NestJS ni Prisma.
Los controladores no deben implementar autorización de negocio de forma aislada.
Los casos de uso deben verificar permisos y contexto.
Las reglas críticas deben vivir en dominio/aplicación, no solo en React.
Los adaptadores de infraestructura deben implementar puertos definidos.
Los módulos no deben consultar directamente repositorios internos ajenos.
Evitar dependencias circulares.
17.2 Gestión de errores
Respuestas genéricas al usuario.
Detalles técnicos solo en logs protegidos.
No devolver stack traces.
No exponer nombres de tablas, columnas o consultas.
Incluir `traceId` para diagnóstico.
No incluir datos sensibles en mensajes.
17.3 Dependencias
Mantener inventario de dependencias.
Utilizar lockfiles.
Revisar vulnerabilidades conocidas.
Actualizar bibliotecas críticas.
Eliminar paquetes sin uso.
Revisar scripts de instalación.
Verificar integridad de paquetes cuando la herramienta lo permita.
No instalar dependencias por sugerencias no verificadas.
Generar SBOM en el proceso de entrega cuando sea viable.
17.4 Revisión de código
Revisar especialmente:
Controladores y guards.
DTO y mapeos.
Servicios de autorización.
Consultas de repositorios.
Cambios de rol.
Operaciones de aprobación.
Subida y descarga de archivos.
Exportaciones.
Uso de SQL raw.
Configuración de cookies, CORS y CSP.
Logs y gestión de secretos.
---
18. Seguridad de infraestructura, Docker y despliegue
18.1 Servidores
Sistema operativo soportado y actualizado.
Parches de seguridad oportunos.
SSH con claves, sin acceso root directo.
MFA para accesos administrativos cuando sea posible.
Firewall con mínimo de puertos.
Separación de usuarios y permisos.
Protección de consola y paneles de administración.
Sin servicios de desarrollo expuestos.
Sin credenciales por defecto.
Sin bases de datos accesibles desde redes públicas.
18.2 Docker
Imágenes oficiales o verificadas.
Fijar versiones y preferir referencias inmutables/digest en producción.
Construcciones reproducibles.
Ejecutar contenedores como usuario no root.
Sistema de archivos de solo lectura cuando sea viable.
Eliminar capabilities innecesarias.
No montar socket Docker en contenedores de aplicación.
No almacenar secretos en `Dockerfile`, imagen o repositorio.
Limitar CPU, memoria y procesos.
Escanear imágenes.
Mantener imágenes base actualizadas.
Separar redes internas y públicas.
18.3 Nginx / proxy inverso
TLS correctamente configurado.
Proxy headers confiables.
Límites de body.
Timeouts.
Rate limiting complementario.
Ocultar versión del servidor cuando sea apropiado.
No exponer rutas internas.
Configurar cabeceras de seguridad.
Restringir métodos HTTP.
Validar origen de cabeceras reenviadas.
Evitar que el backend confíe en `X-Forwarded-For` de cualquier cliente.
18.4 Separación de ambientes
Desarrollo, QA, preproducción y producción separados.
Bases de datos independientes.
Secretos independientes.
Accesos productivos restringidos.
Datos reales no se copian a QA sin autorización y anonimización.
No utilizar cuentas compartidas.
Registrar despliegues y cambios.
---
19. Gestión de secretos y criptografía
19.1 Secretos
Secretos incluyen:
Credenciales de base de datos.
Claves de sesión.
Claves de firma.
Claves de cifrado.
Credenciales SMTP.
Tokens de integración.
Credenciales de infraestructura.
Controles:
Almacenar en gestor de secretos o mecanismo protegido del entorno.
No subir a Git.
No incluir en imágenes Docker.
No imprimir en logs.
Rotar ante exposición y según política.
Limitar acceso por servicio y ambiente.
Separar secretos de desarrollo y producción.
Documentar responsables de rotación.
19.2 Criptografía
Utilizar bibliotecas y algoritmos estándar mantenidos.
No implementar criptografía propia.
Usar TLS para transporte.
Hash de contraseñas con algoritmo específico para contraseñas.
Hash de tokens aleatorios para verificación cuando corresponda.
Cifrado autenticado para datos que requieran cifrado de aplicación.
Gestión y rotación de claves.
No reutilizar una misma clave para múltiples propósitos.
No codificar secretos en Base64 creyendo que están cifrados.
---
20. Auditoría, monitoreo y detección
20.1 Eventos que deben registrarse
Inicio de sesión exitoso y fallido.
Cierre de sesión.
Sesión expirada o revocada.
MFA exitoso o fallido.
Recuperación o cambio de contraseña.
Creación, desactivación y modificación de usuarios.
Asignación o revocación de roles.
Cambios de permisos.
Intentos de acceso denegado.
Consultas y exportaciones sensibles.
Cambios en demanda y disponibilidad.
Creación y modificación de asignaciones.
Envío a revisión.
Dictamen y devolución.
Aprobación y rechazo.
Cambios de reglas de carga.
Errores de integridad y concurrencia.
Operaciones administrativas de infraestructura.
20.2 Campos de auditoría
Identificador del evento.
Fecha y hora sincronizada.
Usuario/actor.
Acción.
Recurso y su identificador.
Resultado.
Motivo/código.
IP y User-Agent cuando sea apropiado.
Identificador de correlación.
Valores anteriores y nuevos solo cuando sea necesario y permitido.
20.3 Nunca registrar
Contraseñas.
Tokens de sesión en claro.
Refresh tokens.
Claves privadas.
Secretos de entorno.
Datos personales no necesarios.
Cuerpos completos de solicitudes sensibles.
Documentos adjuntos completos sin una razón y control específico.
20.4 Detección y alertas
Alertar ante:
Múltiples fallos de login.
Intentos de acceso a funciones administrativas.
Cambios de roles o permisos.
Accesos desde patrones inusuales.
Exportaciones masivas.
Múltiples intentos BOLA/IDOR.
Repetidos intentos de aprobación.
Cambios fuera de horario si la política lo considera relevante.
Desactivación de auditoría.
Fallos de backup.
Errores 5xx sostenidos.
Aumento anormal de solicitudes.
Las alertas deben ser accionables y no depender exclusivamente de IP, ya que usuarios legítimos pueden compartir redes o cambiar de dirección.
---
21. Protección de datos y privacidad
Definir clasificación de información.
Recoger únicamente datos necesarios.
Limitar visualización por rol y finalidad.
Enmascarar identificadores y datos personales cuando no sean necesarios.
Definir retención y eliminación conforme a política institucional.
Proteger documentos de docentes.
Controlar exportaciones.
Evitar compartir datos reales en tickets o ambientes de prueba.
Anonimizar datos para pruebas.
Restringir acceso a respaldos.
Documentar finalidad y base institucional del tratamiento.
Coordinar con responsables de privacidad y normativa aplicable en Perú.
Este informe no constituye asesoría legal ni determina por sí mismo la base jurídica o los plazos de retención.
---
22. Seguridad del ciclo de desarrollo (SSDLC)
22.1 Antes de programar
Revisar amenazas y activos.
Definir permisos.
Identificar datos sensibles.
Diseñar flujos de sesión.
Definir validaciones de dominio.
Revisar contratos API.
Evaluar dependencias y componentes externos.
22.2 Durante desarrollo
Revisiones de código.
Análisis estático.
Pruebas unitarias de autorización.
Pruebas de integración.
Escaneo de dependencias.
Secret scanning.
Validación de migraciones.
Pruebas de seguridad por endpoint.
22.3 Antes de liberar
SAST.
SCA.
DAST en ambiente controlado.
Pruebas manuales de autorización.
Pruebas BOLA/IDOR.
Pruebas de CSRF y XSS.
Revisión de configuración.
Prueba de restauración.
Revisión de permisos privilegiados.
Aprobación de seguridad.
22.4 Pipeline de seguridad
```mermaid
flowchart TD
    A["Commit / Pull Request"] --> B["Lint y análisis estático"]
    B --> C["Secret scanning"]
    C --> D["SCA / dependencias"]
    D --> E["Pruebas unitarias e integración"]
    E --> F["Build e imagen"]
    F --> G["Escaneo de imagen"]
    G --> H["Deploy QA"]
    H --> I["DAST y pruebas API"]
    I --> J["Revisión de resultados"]
    J --> K{"¿Riesgo aceptable?"}
    K -->|No| L["Bloquear liberación"]
    K -->|Sí| M["Aprobación y despliegue"]
```
---
23. Plan de pruebas de seguridad
23.1 Principio
Cada control descrito debe tener una prueba verificable. No basta con documentar que existe un guard o una política: debe probarse que el ataque falla desde una solicitud real.
23.2 Casos críticos de autorización
ID	Prueba	Resultado esperado	Prioridad
SEC-001	Usuario cambia `role` en localStorage	No cambia privilegios backend	P0
SEC-002	Usuario añade `role: ADMIN` al JSON	Campo rechazado/ignorado; sin escalamiento	P0
SEC-003	Operador llama endpoint de administración	403	P0
SEC-004	Docente cambia ID de otro docente	Acceso denegado	P0
SEC-005	Usuario cambia ID de propuesta	No accede a recurso fuera de ámbito	P0
SEC-006	Usuario envía `approved=true`	No se aprueba	P0
SEC-007	Revisor intenta aprobar	Denegado si no tiene permiso	P0
SEC-008	Aprobador intenta aprobar versión sin dictamen requerido	Transición rechazada	P0
SEC-009	Usuario modifica versión aprobada	Operación rechazada	P0
SEC-010	Usuario intenta asignarse un permiso	Denegado y auditado	P0
SEC-011	Usuario llama endpoint sin cookie	401	P0
SEC-012	Sesión revocada reutilizada	401	P0
SEC-013	Solicitud CSRF desde origen externo	Rechazada	P0
SEC-014	XSS en observación	No ejecuta código	P0
SEC-015	SQL injection en filtros	No altera consulta ni datos	P0
SEC-016	Exportación sin permiso	403	P0
SEC-017	Descarga documento ajeno	Denegada	P0
SEC-018	Repetir aprobación	No duplica ni altera decisión	P0
SEC-019	Modificar `ownerId` en body	Backend conserva propietario autorizado	P0
SEC-020	Usuario inactivo reutiliza sesión	Acceso denegado	P0
23.3 Casos de login y sesión
ID	Prueba	Resultado esperado
SEC-LOGIN-001	Contraseña incorrecta	Mensaje genérico
SEC-LOGIN-002	Usuario inexistente	Respuesta equivalente a credenciales inválidas
SEC-LOGIN-003	Intentos masivos	Rate limit/detección
SEC-LOGIN-004	Usuario desactivado	No se autentica
SEC-LOGIN-005	Token de sesión en URL	No se acepta
SEC-LOGIN-006	Cookie sin Secure en producción	Configuración rechazada en verificación
SEC-LOGIN-007	Cookie accesible por JavaScript	No debe ser accesible
SEC-LOGIN-008	Cambio de contraseña	Sesiones revocadas según política
SEC-LOGIN-009	Logout	Sesión invalidada en servidor
SEC-LOGIN-010	Sesión expirada	Acceso rechazado
SEC-LOGIN-011	MFA incorrecto	Acceso denegado
SEC-LOGIN-012	Reutilización de token de recuperación	Segundo uso rechazado
23.4 Casos de API y datos
Campos no permitidos en DTO.
Tipos inválidos.
Parámetros enormes.
Paginación excesiva.
Filtros no permitidos.
Inyección en ordenamiento.
Carga de archivo no permitido.
Archivo sobredimensionado.
CSV formula injection.
Acceso a logs.
Acceso directo a base de datos desde red no autorizada.
Exposición de stack trace.
CORS desde origen no permitido.
23.5 Herramientas candidatas
Herramienta	Uso
OWASP ZAP	DAST y análisis de superficie web
Burp Suite	Interceptación y pruebas manuales de solicitudes
Playwright	Flujos automatizados y pruebas de permisos
Jest/Vitest	Pruebas unitarias de autorización y dominio
Supertest	Pruebas HTTP del backend
Semgrep	Análisis estático
Gitleaks	Detección de secretos
npm audit / herramientas SCA	Dependencias
Trivy	Imágenes y componentes
k6	Resistencia a abuso y rendimiento controlado
Las herramientas detectan clases de problemas, pero no reemplazan revisión manual ni pruebas de lógica de autorización.
---
24. Criterios de aceptación de seguridad
24.1 Criterios obligatorios antes de producción
Ningún rol se acepta desde el cliente como autoridad.
Todos los endpoints privados requieren autenticación.
Cada operación sensible requiere permiso explícito.
Los recursos se validan por ámbito y propiedad.
No existen vulnerabilidades críticas o altas sin tratamiento aprobado.
No se exponen secretos en repositorio, frontend, logs o imágenes.
Cookies de sesión tienen atributos adecuados.
CSRF está cubierto si se utilizan cookies.
MFA está habilitado para cuentas privilegiadas según política aprobada.
Las sesiones se pueden revocar.
Los cambios de roles y aprobaciones quedan auditados.
Las versiones aprobadas no se alteran.
Los archivos y exportaciones están protegidos.
La base de datos no es pública.
Los respaldos están protegidos y su restauración se probó.
La configuración de producción no revela errores internos.
Las pruebas SEC P0 están aprobadas.
24.2 No-Go inmediato
No liberar si:
Se puede cambiar rol desde DevTools y obtener privilegios.
Un usuario puede llamar un endpoint sin permiso.
Existe acceso BOLA/IDOR a propuestas, docentes o documentos.
Se puede aprobar una versión manipulando el JSON.
Se puede modificar una versión aprobada.
Se puede reutilizar una sesión revocada.
Se exponen credenciales o tokens.
Se puede acceder directamente a PostgreSQL desde internet.
Existen vulnerabilidades críticas explotables sin mitigación.
No se puede restaurar la base de datos.
---
25. Respuesta a incidentes
25.1 Eventos
Cuenta comprometida.
Sesión secuestrada.
Escalamiento de privilegios.
Acceso a datos fuera de ámbito.
Alteración de asignaciones.
Aprobación no autorizada.
Exposición de documentos.
Filtración de credenciales o secretos.
Vulnerabilidad explotada.
Ransomware o compromiso de servidor.
25.2 Procedimiento
Detectar y registrar incidente.
Clasificar severidad e impacto.
Contener: revocar sesiones, bloquear cuenta o aislar componente.
Preservar logs y evidencias.
Determinar recursos y usuarios afectados.
Rotar secretos comprometidos.
Corregir vulnerabilidad.
Restaurar datos si hubo alteración, conforme al plan.
Verificar integridad.
Notificar a responsables institucionales según protocolo.
Documentar causa raíz y acciones preventivas.
25.3 Evidencia
No alterar logs originales.
Mantener cadena de custodia cuando corresponda.
Registrar fechas y responsables.
Restringir acceso a evidencias.
Evitar divulgar datos personales en reportes generales.
---
26. Responsabilidades operativas
Responsable	Responsabilidad
Administrador de aplicación	Gestión de usuarios y parámetros autorizados
Líder técnico	Arquitectura segura y revisión de código
Desarrollo backend	Autenticación, autorización y validación servidor
Desarrollo frontend	UX segura, sin asumir autoridad de permisos
QA / seguridad	Pruebas de abuso, autorización y vulnerabilidades
TI / infraestructura	Red, servidores, certificados, respaldos y monitoreo
Responsable institucional	Aprobar roles, reglas y excepciones
Auditor autorizado	Revisar evidencias y trazabilidad
No se deben compartir cuentas administrativas. Toda operación privilegiada debe poder atribuirse a una persona identificada.
---
27. Matriz de controles por componente
Componente	Controles mínimos
Login	TLS, hash de contraseña, MFA según riesgo, rate limit, mensajes genéricos
Recuperación	Token de un solo uso, expiración, hash, revocación de sesiones
Sesión	Cookie segura, HttpOnly, SameSite, rotación, expiración, revocación
Frontend	No almacenar secretos, CSP, codificación de salida, UX por permisos
API	Guards, DTO allowlist, autorización por objeto, rate limit, errores controlados
Panel admin	MFA, reautenticación, segregación, auditoría
Panel operador	Permisos de escritura delimitados, no aprobar, no administrar roles
Panel revisor	Dictamen controlado, versión exacta, no modificar asignaciones bloqueadas
Panel aprobador	MFA, reautenticación, estado válido, aprobación transaccional
Panel docente	Acceso propio, ámbito restringido
Panel auditor	Solo lectura, minimización, exportación controlada
Base de datos	Red privada, mínimo privilegio, integridad, cifrado y backup
Archivos	Allowlist, escaneo, almacenamiento aislado, autorización de descarga
Infraestructura	Parches, firewall, contenedores no root, secretos protegidos
CI/CD	SAST, SCA, secret scanning, escaneo de imágenes
Monitoreo	Auditoría, alertas, logs protegidos y respuesta
---
28. Plan de implementación por fases
Fase 0 – Definición institucional
Aprobar matriz de roles y permisos.
Definir proveedor de identidad o autenticación propia.
Clasificar información.
Definir política de sesión.
Definir MFA.
Definir política de recuperación.
Definir segregación de funciones.
Validar normativa y política de TI.
Entregable: línea base de seguridad aprobada.
Fase 1 – Fundaciones seguras
HTTPS y proxy.
Gestión de secretos.
Configuración segura NestJS.
Cookies y sesiones.
Autenticación.
CSRF.
Rate limiting.
Manejo seguro de errores.
Logging base.
Entregable: plataforma autenticada con sesión segura.
Fase 2 – Autorización
RBAC.
Permisos granulares.
Guards.
Políticas por recurso.
Separación de funciones.
Matriz de autorización automatizada.
Entregable: backend con autorización centralizada.
Fase 3 – Seguridad de módulos
Protección por módulo.
Protección BOLA/IDOR.
DTO allowlist.
Validación de dominio.
Auditoría de operaciones.
Protección de documentos y exportaciones.
Entregable: módulos funcionales protegidos.
Fase 4 – Seguridad avanzada
MFA.
Reautenticación.
Detección de anomalías.
Revisión de dependencias.
SAST, DAST y escaneo de contenedores.
Hardening de infraestructura.
Entregable: controles avanzados integrados.
Fase 5 – Validación y producción
Pruebas de penetración autorizadas.
Pruebas de regresión de seguridad.
Restauración de respaldos.
Revisión de privilegios.
Corrección de hallazgos.
Aprobación institucional.
Entregable: informe de seguridad y autorización de salida.
---
29. Decisiones pendientes
Las siguientes decisiones deben cerrarse antes de implementar seguridad de producción:
¿La UPLA cuenta con SSO, LDAP, Active Directory u otro proveedor de identidad?
¿Se utilizará autenticación institucional o cuentas propias?
¿MFA será obligatorio para todos o, como mínimo, para perfiles privilegiados?
¿Se permitirán sesiones simultáneas?
¿Cuál será el tiempo de inactividad y expiración absoluta?
¿Qué roles pueden administrar usuarios y asignar permisos?
¿Se exige separación entre operador, revisor y aprobador?
¿Qué información es confidencial o restringida?
¿Qué documentos pueden adjuntarse?
¿Qué formatos de exportación están autorizados?
¿Dónde se desplegará el sistema?
¿Qué servicios de monitoreo y gestión de secretos ofrece TI?
¿Cuál será la política de retención de auditoría?
¿Qué protocolo institucional se aplicará ante incidentes?
No se deben asumir respuestas a estas preguntas. Las decisiones deben documentarse y aprobarse.
---
30. Checklist de seguridad previo a producción
Autenticación y sesiones
[ ] HTTPS en todo el sitio.
[ ] Contraseñas almacenadas con hash robusto.
[ ] Mensajes de login no permiten enumeración.
[ ] Rate limiting implementado.
[ ] MFA para perfiles privilegiados.
[ ] Cookies `Secure`, `HttpOnly`, `SameSite`.
[ ] Sesión rotada al autenticar.
[ ] Expiración por inactividad y absoluta.
[ ] Logout invalida sesión en servidor.
[ ] Cambio de contraseña revoca sesiones según política.
[ ] Recuperación con token de un solo uso.
Autorización
[ ] Roles obtenidos del servidor.
[ ] Ningún endpoint confía en `role` del cliente.
[ ] Permisos por operación.
[ ] Verificación de propiedad/ámbito por recurso.
[ ] Denegación por defecto.
[ ] Protección contra BOLA/IDOR.
[ ] DTO con allowlist.
[ ] Sin mass assignment.
[ ] Separación operador/revisor/aprobador.
[ ] Cambios de rol auditados.
Aplicación y API
[ ] CSRF cubierto.
[ ] XSS cubierto.
[ ] SQL injection probado.
[ ] CORS restrictivo.
[ ] CSP configurada.
[ ] Cabeceras de seguridad.
[ ] Rate limiting por endpoint.
[ ] Errores sin detalles internos.
[ ] Límites de payload.
[ ] Validación de parámetros.
Datos y archivos
[ ] PostgreSQL no expuesto públicamente.
[ ] Cuentas de DB con mínimo privilegio.
[ ] Restricciones e integridad.
[ ] Transacciones críticas.
[ ] Auditoría protegida.
[ ] Archivos aislados y validados.
[ ] Exportaciones autorizadas.
[ ] CSV formula injection mitigado.
[ ] Backups cifrados y restauración probada.
Infraestructura y operación
[ ] Sistema operativo actualizado.
[ ] Firewall restrictivo.
[ ] Contenedores no root.
[ ] Secretos fuera del repositorio.
[ ] Imágenes escaneadas.
[ ] Dependencias revisadas.
[ ] Logs sin credenciales.
[ ] Alertas de seguridad.
[ ] Plan de incidentes.
[ ] Prueba de penetración autorizada.
[ ] Hallazgos críticos y altos corregidos o aceptados formalmente.
---
31. Conclusiones
La seguridad del sistema no puede depender de la interfaz web. Cualquier usuario puede inspeccionar y modificar el navegador, alterar variables, cambiar parámetros y enviar peticiones construidas manualmente. Por ello, el backend debe ser la autoridad única para identidad, permisos, alcance de recursos y transiciones de negocio.
La protección más importante contra el cambio de rol desde DevTools es no confiar jamás en el rol enviado por el cliente. El servidor debe obtener la identidad de una sesión válida, recuperar los permisos desde una fuente confiable y comprobarlos en cada solicitud. Además, debe validar que el usuario tenga acceso al recurso concreto y que la operación sea válida en su estado actual.
Para este sistema se recomienda combinar sesiones seguras en cookies, RBAC con autorización contextual, MFA para cuentas privilegiadas, validación estricta, transacciones, auditoría, protección de archivos, hardening de infraestructura y pruebas de seguridad continuas.
La seguridad debe integrarse desde el primer sprint. No debe agregarse únicamente al final ni considerarse terminada por ocultar botones, instalar un firewall o ejecutar un escáner automático.
Criterio de liberación: ningún usuario debe poder obtener privilegios, consultar recursos ajenos, alterar asignaciones o aprobar propuestas mediante la manipulación del navegador o de solicitudes HTTP. Esto debe demostrarse mediante pruebas negativas automatizadas y pruebas de penetración autorizadas.
---
32. Referencias técnicas oficiales
OWASP Foundation. Application Security Verification Standard (ASVS) 5.0.0. https://asvs.owasp.org/
OWASP Foundation. Authorization Cheat Sheet. https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
OWASP Foundation. Authentication Cheat Sheet. https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html
OWASP Foundation. Session Management Cheat Sheet. https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html
OWASP Foundation. Cross-Site Request Forgery Prevention Cheat Sheet. https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html
OWASP Foundation. Cross Site Scripting Prevention Cheat Sheet. https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html
OWASP Foundation. Password Storage Cheat Sheet. https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html
OWASP Foundation. REST Security Cheat Sheet. https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html
OWASP Foundation. File Upload Cheat Sheet. https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html
OWASP Foundation. Logging Cheat Sheet. https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html
OWASP Foundation. Content Security Policy Cheat Sheet. https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html
OWASP Foundation. Web Security Testing Guide. https://owasp.org/www-project-web-security-testing-guide/
NestJS. Security – Authentication. https://docs.nestjs.com/security/authentication
NestJS. Security – Authorization. https://docs.nestjs.com/security/authorization
PostgreSQL. Documentation. https://www.postgresql.org/docs/
NIST. Digital Identity Guidelines, SP 800-63. https://pages.nist.gov/800-63-4/
Las referencias se utilizan como guías técnicas. La declaración de conformidad con OWASP ASVS u otro estándar requiere una evaluación formal, versión definida, nivel de verificación acordado y evidencia de cada requisito aplicable.
---
Anexo A. Ejemplo de política de autorización
Pseudocódigo ilustrativo:
```typescript
async function aprobarVersion(
  actor: AuthenticatedUser,
  versionId: string
) {
  // 1. Identidad y estado de cuenta provienen del servidor.
  assert(actor.isActive);

  // 2. Permiso explícito; nunca se toma del body.
  assertPermission(actor, "aprobaciones.aprobar");

  // 3. Cargar recurso desde repositorio.
  const version = await versionRepository.findById(versionId);
  if (!version) throw new NotFoundError();

  // 4. Verificar ámbito y competencia.
  await authorizationPolicy.assertCanApprove(actor, version);

  // 5. Verificar transición y condiciones de negocio.
  approvalPolicy.assertEligible(version);

  // 6. Persistir transición y auditoría en una transacción.
  return transactionManager.run(async (tx) => {
    const current = await tx.versions.findForUpdate(versionId);

    approvalPolicy.assertEligible(current);

    const result = await tx.approvals.create({
      versionId: current.id,
      approvedBy: actor.id
    });

    await tx.versions.markApproved(current.id);
    await tx.audit.recordApproval(actor.id, current.id);

    return result;
  });
}
```
Este ejemplo no es código listo para producción. Debe adaptarse a las interfaces reales, estrategia de transacciones, control de concurrencia y modelo de dominio.
Anexo B. Prueba manual de cambio de rol desde navegador
Iniciar sesión con una cuenta de operador de prueba.
Abrir DevTools.
Modificar cualquier variable local que represente el rol.
Intentar abrir la ruta de administración.
Capturar una solicitud legítima de consulta.
Repetirla con una herramienta de pruebas modificando el JSON para incluir `role: "ADMIN"` o `isAdmin: true`.
Invocar directamente un endpoint administrativo.
Intentar asignar un rol privilegiado a la propia cuenta.
Verificar respuesta HTTP.
Verificar que no hubo cambio en base de datos.
Verificar registro de intento no autorizado.
Resultado esperado: el usuario continúa teniendo únicamente los permisos de su cuenta en servidor. Las solicitudes privilegiadas se rechazan y quedan registradas cuando corresponda.
Anexo C. Regla no negociable para desarrollo
```text
NO CONFIAR EN EL CLIENTE.

El navegador presenta información y solicita operaciones.
El backend autentica, autoriza y valida.
El dominio determina si la operación es válida.
La base de datos protege la integridad.
La auditoría conserva evidencia.
Las pruebas demuestran que los controles resisten solicitudes manipuladas.
```