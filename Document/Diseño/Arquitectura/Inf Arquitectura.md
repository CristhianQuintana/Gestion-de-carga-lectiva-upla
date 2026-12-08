INFORME DE ARQUITECTURA DE SOFTWARE
Sistema Web de Gestión de Carga Lectiva Docente – Facultad de Medicina Humana, UPLA
Campo	Detalle
Sistema	Sistema Web de Gestión de Carga Lectiva Docente
Institución	Universidad Peruana Los Andes – Facultad de Medicina Humana
Documento	Informe de arquitectura de software
Versión	1.0
Estado	Propuesta arquitectónica para validación
Fecha	Noviembre de 2026
Arquitectura candidata	Monolito modular + DDD + arquitectura hexagonal
---
Control de cambios
Versión	Descripción
1.0	Primera propuesta integral de arquitectura lógica, aplicación, dominio, datos, seguridad y despliegue.
1. Resumen ejecutivo
Este documento define la propuesta de arquitectura de software para el Sistema Web de Gestión de Carga Lectiva Docente de la Facultad de Medicina Humana de la Universidad Peruana Los Andes (UPLA).
El sistema busca apoyar la administración de periodos académicos, asignaturas, docentes, secciones, demanda académica, disponibilidad, perfiles, reglas de carga, propuestas de asignación, revisión, aprobación, reportes y trazabilidad.
Se propone una arquitectura de monolito modular, con límites de dominio explícitos y una organización interna basada en principios de Domain-Driven Design (DDD) y arquitectura hexagonal. La aplicación se desplegará inicialmente como una unidad, pero sus módulos mantendrán responsabilidades, contratos y dependencias controladas.
El stack tecnológico candidato es:
Frontend: React + TypeScript.
Backend: NestJS + TypeScript.
API: REST documentada mediante OpenAPI.
Base de datos: PostgreSQL.
Acceso a datos: Prisma ORM, sujeto a prueba de concepto.
Infraestructura: Docker y Linux; Nginx como proxy inverso, sujeto al entorno institucional.
Pruebas: unitarias, integración, API y extremo a extremo.
La recomendación de monolito modular responde a la naturaleza del dominio: las operaciones de asignación, versionado, revisión y aprobación mantienen relaciones transaccionales y necesitan consistencia. No existe, con la información disponible, una necesidad demostrada que justifique iniciar con microservicios.
Este documento es una propuesta técnica. No reemplaza la aprobación de TI ni la validación de las reglas académicas por las autoridades competentes de la UPLA.
---
2. Propósito del documento
2.1 Objetivo general
Definir una arquitectura de software que organice los componentes, módulos, responsabilidades, dependencias, datos, seguridad y despliegue del sistema de gestión de carga lectiva docente.
2.2 Objetivos específicos
Delimitar el sistema y sus actores.
Definir la arquitectura lógica y de despliegue inicial.
Establecer módulos funcionales y sus responsabilidades.
Definir la organización interna de cada módulo.
Establecer reglas de comunicación y dependencia entre módulos.
Definir principios de persistencia, transacciones y consistencia.
Establecer controles transversales de seguridad y auditoría.
Proponer una estructura de carpetas para frontend, backend, base de datos e infraestructura.
Identificar decisiones pendientes y criterios de validación.
2.3 Audiencia
Equipo de desarrollo.
Responsable técnico o arquitecto de software.
Operadores de carga lectiva.
Responsables académicos y autoridades que validen el proceso.
Oficina de tecnologías de información de la UPLA.
---
3. Contexto y alcance funcional
3.1 Capacidades contempladas
La arquitectura debe soportar las siguientes capacidades:
Autenticación y autorización.
Administración de usuarios, roles y permisos.
Gestión de periodos académicos.
Gestión de ciclos, asignaturas, docentes y secciones.
Registro de componentes de sección.
Registro de demanda académica.
Registro y consulta de disponibilidad docente.
Gestión de perfiles y requisitos docentes.
Configuración de reglas de carga lectiva.
Elaboración de propuestas y asignaciones.
Validación de disponibilidad, perfil, límites y solapamientos.
Versionado de propuestas.
Envío a revisión, observación y devolución.
Aprobación o rechazo conforme al procedimiento institucional.
Reportes de cobertura, carga docente e indicadores.
Auditoría y consulta de evidencias autorizadas.
3.2 Fuera del alcance inicial
Salvo que la institución amplíe formalmente el alcance, la arquitectura inicial no contempla:
Matrícula de estudiantes.
Gestión de pagos.
Registro de asistencia.
Registro de notas.
Aula virtual.
Gestión integral de aulas.
ERP institucional.
Optimización automática de asignaciones.
Firma digital certificada.
3.3 Principios de diseño
Separación de responsabilidades.
Dominio independiente de frameworks y mecanismos externos.
Integridad de datos como prioridad.
Seguridad desde el diseño.
Trazabilidad de operaciones críticas.
Configuración explícita de reglas institucionales.
Evolución incremental.
Simplicidad operativa inicial.
Pruebas automatizadas para reglas críticas.
No introducir infraestructura sin una necesidad demostrable.
---
4. Actores y límites del sistema
Los siguientes actores se utilizan como referencia del análisis funcional. Los permisos exactos deben corresponder a la matriz de autorización aprobada por la UPLA.
Código	Actor	Responsabilidad principal
ACT-01	Administrador del sistema	Gestionar usuarios, roles, permisos y parámetros técnicos autorizados.
ACT-02	Operador de carga lectiva	Registrar información académica, demanda, disponibilidad documentada y propuestas de asignación.
ACT-03	Responsable académico / revisor	Revisar propuestas, validar reglas, formular observaciones y emitir dictámenes.
ACT-04	Autoridad aprobadora	Aprobar o rechazar versiones revisadas, según atribuciones institucionales.
ACT-05	Docente	Consultar su carga y, si la institución lo habilita, registrar o confirmar disponibilidad.
ACT-06	Consulta institucional / auditor	Consultar información, reportes y evidencias autorizadas en modo lectura.
Nota de diseño: la separación entre revisor y autoridad aprobadora es una propuesta de control de responsabilidades. Debe verificarse contra el procedimiento formal de la Facultad. El docente puede ser beneficiario del sistema sin que necesariamente deba disponer de una cuenta en el MVP; esa decisión requiere validación.
4.1 Diagrama de contexto C4 – Nivel 1
```mermaid
flowchart LR
    OP["Operador de carga lectiva"]
    REV["Responsable académico / revisor"]
    AUT["Autoridad aprobadora"]
    DOC["Docente"]
    ADM["Administrador del sistema"]
    AUD["Consulta institucional / auditor"]

    SYS["Sistema Web de Gestión de Carga Lectiva Docente<br/>UPLA"]

    DB[("PostgreSQL")]
    IDP["Proveedor institucional de identidad<br/>(si existe y se integra)"]
    STORE["Almacenamiento documental<br/>(si se habilita)"]

    OP -->|"Registra demanda y propuestas"| SYS
    REV -->|"Revisa y observa"| SYS
    AUT -->|"Aprueba o rechaza"| SYS
    DOC -->|"Consulta / disponibilidad habilitada"| SYS
    ADM -->|"Administra accesos y parámetros"| SYS
    AUD -->|"Consulta reportes y evidencias"| SYS

    SYS --> DB
    SYS -.->|"Autenticación federada opcional"| IDP
    SYS -.->|"Documentos y evidencias"| STORE
```
El proveedor de identidad y el almacenamiento documental externo son posibilidades de integración, no componentes confirmados.
---
5. Decisión de arquitectura de alto nivel
5.1 Alternativas consideradas
Alternativa	Ventajas	Desventajas	Evaluación
Monolito tradicional sin límites	Despliegue sencillo	Alto riesgo de acoplamiento y concentración de lógica	No recomendado sin modularidad
Monolito modular	Simplicidad operativa, límites internos y transacciones directas	Despliegue conjunto; exige disciplina modular	Recomendado inicialmente
Microservicios	Despliegue y escalamiento independiente	Comunicación distribuida, consistencia eventual, observabilidad y operación más complejas	No justificado inicialmente
Serverless	Escalamiento administrado de funciones	Dependencia del proveedor y límites operativos	No recomendado como arquitectura principal inicial
5.2 Decisión
Se propone un monolito modular. El sistema se compilará y desplegará como una aplicación backend principal, organizada en módulos de negocio con interfaces y dependencias explícitas.
La arquitectura interna de cada módulo aplicará:
DDD para modelar el lenguaje y las reglas del dominio.
Arquitectura hexagonal para separar el núcleo de negocio de los mecanismos externos.
Principios de Clean Architecture para controlar la dirección de las dependencias.
Inyección de dependencias para conectar implementaciones con sus abstracciones.
Estos enfoques son complementarios y no representan servicios o procesos independientes.
5.3 Justificación
El alcance funcional corresponde a un dominio institucional delimitado.
Las asignaciones, versiones, revisiones y aprobaciones mantienen relaciones que requieren consistencia.
Las transacciones locales son más sencillas de implementar y verificar.
La operación inicial requiere una infraestructura moderada.
Los módulos pueden evolucionar de manera independiente a nivel de código.
La extracción futura de un servicio puede evaluarse si aparece una necesidad real de despliegue o escalamiento independiente.
5.4 Condiciones para reconsiderar microservicios
La decisión podrá revisarse cuando exista evidencia de uno o más factores:
Un módulo requiere escalamiento muy distinto al resto.
Equipos autónomos necesitan desplegar dominios independientemente.
Existen integraciones con ciclos de vida y disponibilidad propios.
La carga de un componente afecta de manera recurrente a toda la aplicación.
Hay capacidad institucional para operar observabilidad distribuida, seguridad servicio a servicio, redes, despliegues y consistencia distribuida.
La división por carpetas o módulos no constituye por sí sola una razón para crear microservicios.
---
6. Vista de contenedores C4 – Nivel 2
6.1 Contenedores lógicos
Contenedor	Tecnología candidata	Responsabilidad
Aplicación web	React + TypeScript	Interfaz para actores institucionales.
API backend	NestJS + TypeScript	Exponer endpoints, autorizar solicitudes y coordinar casos de uso.
Base de datos	PostgreSQL	Persistencia relacional y transaccional.
Almacenamiento documental	Servicio de archivos institucional o compatible	Almacenar evidencias y documentos, si se requiere.
Proxy inverso	Nginx	Terminar TLS, enrutar solicitudes y servir frontend, según despliegue.
Prisma es una biblioteca de acceso a datos utilizada por el backend; no constituye un contenedor independiente.
6.2 Diagrama de contenedores
```mermaid
flowchart TB
    USER["Usuario institucional<br/>Navegador web"]

    subgraph DEPLOY["Entorno de despliegue"]
        PROXY["Proxy inverso<br/>Nginx / HTTPS"]
        WEB["Frontend<br/>React + TypeScript"]
        API["Backend<br/>NestJS - Monolito modular"]
        DB[("PostgreSQL")]
        FILES["Almacenamiento documental<br/>(opcional)"]
        OBS["Logs y monitoreo"]
    end

    USER -->|"HTTPS"| PROXY
    PROXY --> WEB
    WEB -->|"REST / JSON"| PROXY
    PROXY --> API
    API -->|"Prisma / SQL"| DB
    API -.-> FILES
    API --> OBS
```
6.3 Comunicación
Navegador a frontend: HTTPS.
Frontend a backend: API REST sobre HTTPS.
Backend a PostgreSQL: conexión privada, autenticada y cifrada cuando la infraestructura lo permita.
Backend a almacenamiento documental: adaptador definido por interfaz.
Backend a proveedor de identidad: solo si se confirma una integración institucional.
No se debe exponer PostgreSQL directamente a internet ni permitir que el frontend se conecte a la base de datos.
---
7. Arquitectura lógica por capas
La aplicación backend se organiza en cuatro capas principales.
7.1 Presentación
Responsabilidades:
Recibir solicitudes HTTP.
Validar la estructura y formato de entrada.
Aplicar autenticación y autorización.
Invocar casos de uso.
Transformar resultados en respuestas HTTP.
Aplicar paginación y filtros de transporte.
Documentar contratos de API.
Componentes típicos:
Controllers.
DTO.
Pipes y validadores.
Guards.
Serializers.
Exception filters.
La capa de presentación no debe contener reglas académicas ni realizar consultas SQL directamente.
7.2 Aplicación
Responsabilidades:
Implementar casos de uso.
Coordinar operaciones del dominio.
Definir límites transaccionales.
Consultar puertos y repositorios.
Coordinar módulos mediante contratos explícitos.
Gestionar resultados y errores de aplicación.
Ejemplos:
`CrearPropuestaCarga`.
`RegistrarAsignacion`.
`ValidarAsignacion`.
`EnviarVersionARevision`.
`RegistrarDictamen`.
`GenerarNuevaVersion`.
`AprobarVersion`.
`ConsultarCoberturaAcademica`.
7.3 Dominio
Responsabilidades:
Contener entidades y objetos de valor.
Expresar invariantes y reglas de negocio.
Definir políticas de asignación.
Modelar estados y transiciones válidas.
Definir interfaces de repositorios cuando pertenezcan al dominio.
Representar eventos de dominio cuando sean necesarios.
El dominio no debe depender de NestJS, Prisma, HTTP, PostgreSQL ni servicios de infraestructura.
7.4 Infraestructura
Responsabilidades:
Implementar persistencia.
Implementar repositorios.
Conectar con PostgreSQL mediante Prisma o SQL.
Implementar almacenamiento documental.
Integrar correo, identidad u otros servicios si se habilitan.
Proporcionar logging, reloj y otros adaptadores técnicos.
7.5 Dirección de dependencias
La dirección de las dependencias debe apuntar hacia el núcleo:
```mermaid
flowchart TB
    PRES["Presentación<br/>HTTP / Controllers / DTO"]
    APP["Aplicación<br/>Casos de uso"]
    DOM["Dominio<br/>Entidades / reglas / políticas"]
    INF["Infraestructura<br/>Prisma / PostgreSQL / archivos"]

    PRES --> APP
    APP --> DOM
    INF --> DOM
    INF --> APP
```
La infraestructura implementa interfaces que el núcleo define. El dominio no importa clases concretas de infraestructura.
---
8. Módulos funcionales y límites de responsabilidad
Se propone la siguiente división. Los nombres son convenciones de diseño y podrán ajustarse al vocabulario institucional.
Código	Módulo	Responsabilidad	Datos bajo su responsabilidad lógica
MOD-01	Seguridad	Usuarios, roles, permisos y sesiones	Usuarios, roles, permisos y relaciones
MOD-02	Catálogos académicos	Periodos, ciclos, asignaturas, docentes y secciones	Catálogos académicos
MOD-03	Demanda académica	Necesidades académicas y componentes requeridos	Demandas y evidencias de demanda
MOD-04	Disponibilidad y perfiles	Disponibilidad, perfiles y requisitos docentes	Disponibilidades, perfiles y evidencias
MOD-05	Reglas de carga	Parámetros y reglas institucionales	Reglas y parámetros versionables
MOD-06	Asignaciones	Propuestas, versiones y distribución de carga	Propuestas, versiones, asignaciones y horarios
MOD-07	Revisión y aprobación	Dictámenes, observaciones y decisiones	Revisiones y aprobaciones
MOD-08	Reportes	Consultas, indicadores y exportaciones	Definiciones y cortes de indicadores, si se requieren
MOD-09	Auditoría	Trazabilidad de acciones y eventos	Registros de auditoría
La propiedad lógica de los datos no obliga a crear una base de datos por módulo. En la primera versión puede utilizarse una única base PostgreSQL, con límites de acceso y convenciones de esquema controlados.
8.1 MOD-01 Seguridad
Incluye:
Administración de usuarios.
Roles y permisos.
Asignación de roles a usuarios.
Autenticación.
Gestión de sesiones.
Autorización de operaciones.
Bloqueo o desactivación de cuentas, según política.
No debe asumir que todos los actores tienen los mismos permisos. La autorización se basa en permisos concretos y contexto de operación.
8.2 MOD-02 Catálogos académicos
Incluye:
Periodos académicos.
Ciclos académicos.
Asignaturas.
Docentes.
Secciones.
Componentes de sección.
Debe conservar identificadores y códigos institucionales cuando existan. La actualización de catálogos debe evitar alterar retrospectivamente las propuestas históricas.
8.3 MOD-03 Demanda académica
Incluye:
Registro de demanda por periodo y sección.
Componentes de teoría y práctica.
Cantidad o necesidad académica requerida.
Fuente de evidencia.
Estado de validación de la demanda.
Las reglas de cálculo y los formatos oficiales deben ser definidos con la Facultad.
8.4 MOD-04 Disponibilidad y perfiles docentes
Incluye:
Disponibilidad docente.
Rangos horarios.
Perfil docente.
Requisitos para asignaturas o componentes.
Evidencias y vigencia de la información.
La disponibilidad debe conservar su fuente y periodo de validez. Si un docente registra su propia disponibilidad, esa capacidad debe habilitarse explícitamente y contar con validación institucional.
8.5 MOD-05 Reglas de carga lectiva
Incluye:
Parámetros institucionales.
Topes y rangos.
Equivalencias de horas lectivas.
Reglas por tipo de dedicación.
Políticas de asignación.
Vigencia y versionado de reglas.
Los límites no deben codificarse como valores arbitrarios. Se deben parametrizar y aprobar por la autoridad institucional competente.
8.6 MOD-06 Asignaciones
Incluye:
Creación de propuestas.
Versiones de propuestas.
Asignaciones a docentes.
Bloques horarios.
Validación de conflictos.
Cálculo de carga.
Control de doble conteo.
La asignación debe asociarse a una versión de propuesta para conservar el historial de cada distribución.
8.7 MOD-07 Revisión y aprobación
Incluye:
Envío de una versión a revisión.
Bloqueo de edición de la versión enviada, según el flujo aprobado.
Registro de dictámenes.
Observaciones y devolución.
Generación de nuevas versiones.
Aprobación o rechazo por actor autorizado.
La autoridad aprobadora no debe poder aprobar una versión que no cumpla las condiciones del flujo institucional configurado.
8.8 MOD-08 Reportes e indicadores
Incluye:
Cobertura de demanda.
Carga por docente.
Alertas de incompatibilidad.
Estado de propuestas.
Reportes por periodo.
Exportaciones autorizadas.
Los indicadores deben tener definiciones documentadas. Los cortes históricos deben conservar el contexto y la fecha de cálculo cuando se necesite reproducibilidad.
8.9 MOD-09 Auditoría
Incluye:
Actor que ejecutó la operación.
Acción.
Entidad afectada.
Fecha y hora.
Resultado.
Identificador de correlación.
Datos anteriores y posteriores cuando sea necesario y permitido.
La auditoría debe ser protegida contra modificaciones no autorizadas. No debe almacenar contraseñas, tokens ni secretos.
---
9. Interacción y dependencias entre módulos
9.1 Flujo funcional principal
```mermaid
flowchart TD
    A["Catálogos académicos"] --> B["Demanda académica"]
    A --> C["Disponibilidad y perfiles"]
    B --> D["Reglas de carga"]
    C --> D
    D --> E["Asignaciones"]
    E --> F["Propuesta y versión"]
    F --> G["Revisión"]
    G --> H{"¿Dictamen conforme?"}
    H -->|No| I["Observaciones / devolución"]
    I --> J["Nueva versión"]
    J --> G
    H -->|Sí| K["Autoridad aprobadora"]
    K --> L{"¿Decisión?"}
    L -->|Rechazar| M["Rechazo registrado"]
    L -->|Aprobar| N["Versión aprobada"]
    N --> O["Reportes y cobertura"]
    E --> P["Auditoría"]
    G --> P
    K --> P
```
9.2 Reglas de comunicación
Un módulo no debe importar repositorios concretos de otro módulo.
La comunicación se realiza mediante interfaces de aplicación, servicios públicos del módulo o eventos internos explícitos.
Los módulos no deben modificar directamente las tablas de otro módulo.
Las consultas entre módulos deben tener contratos definidos.
Los ciclos de dependencia deben evitarse.
Las operaciones que requieren atomicidad deben ejecutarse dentro de un caso de uso y una transacción apropiada.
No se debe utilizar un bus de eventos distribuido para comunicación interna simple.
9.3 Ejemplo de dependencia
El módulo de asignaciones necesita conocer si un docente satisface el perfil requerido. No debe consultar directamente las tablas internas de perfiles. Debe invocar un contrato del módulo de disponibilidad y perfiles, por ejemplo:
```text
PerfilDocenteQuery
    verificarCompatibilidad(
        docenteId,
        asignaturaId,
        componenteId,
        periodoId
    )
```
El contrato es ilustrativo. La firma definitiva debe derivarse del modelo de dominio y de los requerimientos aprobados.
---
10. Modelo de dominio y conceptos principales
Esta sección define conceptos arquitectónicos; el modelo lógico completo de base de datos se documenta por separado.
10.1 Entidades y conceptos
Usuario.
Rol.
Permiso.
Periodo académico.
Ciclo académico.
Asignatura.
Docente.
Sección.
Componente de sección.
Demanda académica.
Disponibilidad docente.
Perfil docente.
Regla de carga lectiva.
Propuesta de carga.
Versión de propuesta.
Asignación.
Bloque horario.
Revisión.
Aprobación.
Registro de auditoría.
Indicador y corte de indicador, cuando corresponda.
10.2 Agregados candidatos
Los agregados son límites de consistencia del dominio. La selección definitiva requiere revisar invariantes y operaciones reales.
Agregado candidato	Raíz	Responsabilidad
Periodo académico	Periodo	Vigencia y estado del periodo
Demanda académica	Demanda	Necesidad académica y componentes
Disponibilidad docente	Disponibilidad	Rangos y vigencia de disponibilidad
Propuesta de carga	Propuesta	Ciclo de vida de la propuesta
Versión de propuesta	Versión	Estado y contenido de una distribución
Asignación	Asignación	Docente, componente, horas y horarios
Revisión	Revisión	Dictamen y observaciones
Aprobación	Aprobación	Decisión formal de aprobación
No se debe convertir cada tabla en un agregado. Un agregado debe elegirse por las reglas de consistencia que necesita proteger.
10.3 Objetos de valor candidatos
RangoHorario.
CantidadHoras.
CodigoAcademico.
EstadoPropuesta.
PeriodoVigencia.
Identificador de versión.
ResultadoValidacion.
Los objetos de valor deben ser inmutables cuando sea adecuado y validar sus invariantes al construirse.
10.4 Servicios de dominio candidatos
Calculador de carga lectiva.
Validador de solapamientos.
Evaluador de compatibilidad docente.
Evaluador de cobertura.
Evaluador de límites institucionales.
Solo deben crearse servicios de dominio cuando la regla no pertenezca naturalmente a una entidad u objeto de valor.
---
11. Ciclo de vida de propuestas y versiones
11.1 Principio de versionado
Las asignaciones deben asociarse a una versión concreta de propuesta. No deben vincularse únicamente a la propuesta general, porque ello debilitaría la trazabilidad de los cambios.
11.2 Estados candidatos
Los estados siguientes son una propuesta inicial y deben validarse con el procedimiento institucional:
Borrador.
En revisión.
Observada.
Devuelta.
Revisada conforme.
Aprobada.
Rechazada.
Cerrada o reemplazada, si el procedimiento lo requiere.
No todos los estados tienen que pertenecer a una sola máquina de estados. Puede ser necesario separar el estado de la propuesta, de la versión y del dictamen.
11.3 Reglas de transición
Una versión en borrador puede editarse por usuarios autorizados.
Al enviarse a revisión, se registra el envío y se controla su edición.
Las observaciones deben quedar asociadas a la versión revisada.
Las correcciones deben producir una nueva versión cuando así lo establezca el flujo.
La aprobación debe identificar la versión exacta aprobada.
Una versión aprobada debe conservarse como evidencia histórica.
Los cambios posteriores no deben sobrescribir silenciosamente la versión aprobada.
11.4 Diagrama de estados conceptual
```mermaid
stateDiagram-v2
    [*] --> Borrador
    Borrador --> EnRevision: Enviar
    EnRevision --> Observada: Registrar observaciones
    Observada --> NuevaVersion: Corregir
    NuevaVersion --> EnRevision: Reenviar
    EnRevision --> Conforme: Dictamen conforme
    Conforme --> Aprobada: Aprobar
    Conforme --> Rechazada: Rechazar
    Aprobada --> [*]
    Rechazada --> [*]
```
El diagrama debe ajustarse a la política formal de la Facultad. Por ejemplo, la institución podría requerir aprobación directa después de una revisión, una segunda instancia o estados adicionales.
---
12. Reglas críticas de negocio que condicionan la arquitectura
La arquitectura debe permitir aplicar y probar, como mínimo, las siguientes validaciones:
El docente debe estar habilitado para el periodo.
La asignación debe corresponder a una sección y componente existentes.
El docente debe cumplir el perfil requerido, según reglas aprobadas.
La asignación debe respetar la disponibilidad registrada y validada.
Deben detectarse solapamientos horarios.
Deben calcularse las horas de acuerdo con la definición institucional.
Deben detectarse excesos o defectos frente a reglas aplicables.
Debe evitarse el doble conteo de horas.
No se debe modificar una versión bloqueada por revisión o aprobación.
No se debe aprobar sin completar el proceso de revisión exigido.
Las decisiones deben conservar actor, fecha, versión y evidencia.
Los topes y equivalencias no deben inventarse: requieren parámetros validados.
12.1 Validaciones en más de una capa
Frontend: mejora la experiencia y anticipa errores.
Aplicación: verifica precondiciones del caso de uso y permisos.
Dominio: protege invariantes y reglas académicas.
Base de datos: protege integridad referencial, unicidad y restricciones expresables en SQL.
La validación frontend nunca sustituye la validación backend.
---
13. Arquitectura de persistencia y transacciones
13.1 Base de datos
PostgreSQL es el candidato principal por el carácter relacional del dominio.
El backend accederá a la base de datos mediante adaptadores de persistencia. Prisma es el ORM candidato, sujeto a una prueba de concepto con las consultas y transacciones reales del sistema.
13.2 Principios de persistencia
Claves primarias estables.
Claves foráneas para relaciones obligatorias.
Restricciones `NOT NULL`, `UNIQUE` y `CHECK` cuando correspondan.
Índices según consultas y patrones de acceso.
Migraciones versionadas.
Separación de credenciales por ambiente.
Política de respaldo y recuperación.
Historial de versiones para información crítica.
No duplicar datos derivados sin definir cómo se sincronizan.
13.3 Operaciones transaccionales
Se deben evaluar como transacciones, al menos:
Crear propuesta y primera versión.
Registrar asignación y bloques horarios.
Enviar una versión a revisión y cambiar su estado.
Registrar dictamen y observaciones.
Generar nueva versión desde una versión observada.
Registrar aprobación o rechazo.
Registrar operación crítica y su auditoría.
La estrategia exacta de atomicidad de auditoría debe definirse. Para acciones críticas se recomienda que el registro de auditoría se escriba en la misma transacción cuando pertenezca a la misma base de datos y deba ser inseparable de la operación.
13.4 Concurrencia
Se debe analizar qué sucede cuando dos operadores modifican simultáneamente una propuesta. Se recomienda evaluar control de concurrencia optimista mediante un campo de versión o marca de actualización, y transacciones adecuadas para evitar sobrescrituras.
Para restricciones que dependen de varias filas, como solapamientos horarios, la estrategia debe probarse bajo concurrencia. No basta con validar únicamente antes de guardar.
13.5 Almacenamiento documental
Los documentos y evidencias pueden almacenarse en un servicio de archivos o almacenamiento de objetos. PostgreSQL conservaría metadatos, referencias, propietario, tipo, tamaño, hash y permisos, según las necesidades.
La ubicación concreta, política de retención, antivirus, cifrado y respaldo debe aprobarse con TI.
---
14. Arquitectura de seguridad
14.1 Autenticación
Alternativas por evaluar:
Autenticación propia con credenciales administradas por el sistema.
Integración con proveedor institucional de identidad, si existe.
La decisión no está cerrada.
Para una aplicación web institucional, las sesiones seguras mediante cookies pueden ser una opción adecuada si frontend y backend operan bajo un mismo dominio o configuración compatible. Si se necesitan clientes móviles o integraciones de terceros, debe diseñarse un mecanismo de tokens apropiado.
No se debe elegir JWT de manera automática sin analizar el tipo de cliente, revocación, renovación y almacenamiento de credenciales.
14.2 Autorización
Se propone RBAC (Role-Based Access Control) con permisos explícitos.
Ejemplos de permisos:
`usuarios.consultar`
`usuarios.crear`
`catalogos.editar`
`demanda.registrar`
`disponibilidad.consultar`
`asignaciones.crear`
`propuestas.enviar_revision`
`revisiones.registrar_dictamen`
`aprobaciones.aprobar`
`reportes.exportar`
`auditoria.consultar`
Los nombres son ilustrativos. La matriz final debe aprobarse con la institución.
14.3 Controles mínimos
HTTPS obligatorio en ambientes expuestos.
Hash robusto de contraseñas.
Autorización en servidor.
Principio de mínimo privilegio.
Protección de sesiones y cookies.
Protección CSRF cuando el mecanismo de sesión lo requiera.
Validación de entradas.
Consultas parametrizadas.
Gestión segura de secretos.
Límites de solicitudes donde corresponda.
Registro de eventos de seguridad.
Dependencias revisadas y actualizadas.
Separación de ambientes y credenciales.
Respaldos protegidos y restauración probada.
14.4 Auditoría y privacidad
La auditoría debe permitir reconstruir operaciones críticas sin registrar secretos ni información personal innecesaria. El acceso a registros de auditoría debe estar limitado a roles autorizados.
La política de retención, tratamiento de datos personales y acceso a documentos debe ser validada por la UPLA.
---
15. Arquitectura de API
15.1 Estilo
Se propone API REST sobre HTTPS, con respuestas JSON y documentación OpenAPI.
15.2 Versionado
Prefijo sugerido:
```text
/api/v1
```
15.3 Recursos candidatos
```text
/api/v1/autenticacion
/api/v1/usuarios
/api/v1/roles
/api/v1/permisos
/api/v1/periodos
/api/v1/ciclos
/api/v1/asignaturas
/api/v1/docentes
/api/v1/secciones
/api/v1/componentes-seccion
/api/v1/demandas
/api/v1/disponibilidades
/api/v1/perfiles-docentes
/api/v1/reglas-carga
/api/v1/propuestas
/api/v1/propuestas/{id}/versiones
/api/v1/asignaciones
/api/v1/revisiones
/api/v1/aprobaciones
/api/v1/reportes
/api/v1/auditoria
```
La lista es una propuesta de organización de recursos, no un contrato definitivo.
15.4 Convenciones
Métodos HTTP semánticos.
Códigos HTTP consistentes.
Formato de error uniforme.
Paginación en listados.
Filtros y ordenamiento controlados.
DTO independientes de las entidades de persistencia.
Validación de entrada en servidor.
Documentación de permisos por endpoint.
Versionado de cambios incompatibles.
15.5 Ejemplo de respuesta de error
```json
{
  "statusCode": 409,
  "code": "ASIGNACION_CONFLICTO_HORARIO",
  "message": "La asignación presenta un conflicto de horario.",
  "details": {
    "asignacionId": "identificador",
    "conflicto": "solapamiento"
  },
  "traceId": "identificador-de-correlacion"
}
```
El ejemplo es ilustrativo; el contrato final debe definir qué detalles pueden exponerse sin revelar información sensible.
---
16. Estructura de carpetas propuesta
Se propone un monorepositorio para frontend, backend, base de datos, documentación e infraestructura. Esta decisión facilita coordinar contratos y entregas durante la primera etapa, pero puede revisarse si la organización institucional exige repositorios separados.
16.1 Estructura general
```text
sistema-carga-lectiva/
│
├── apps/
│   ├── web/
│   │   ├── public/
│   │   └── src/
│   │       ├── app/
│   │       │   ├── router/
│   │       │   ├── providers/
│   │       │   └── layouts/
│   │       ├── modules/
│   │       │   ├── autenticacion/
│   │       │   ├── usuarios/
│   │       │   ├── catalogos/
│   │       │   ├── demanda/
│   │       │   ├── disponibilidad/
│   │       │   ├── reglas-carga/
│   │       │   ├── asignaciones/
│   │       │   ├── revision-aprobacion/
│   │       │   ├── reportes/
│   │       │   └── auditoria/
│   │       ├── shared/
│   │       │   ├── components/
│   │       │   ├── hooks/
│   │       │   ├── services/
│   │       │   ├── utils/
│   │       │   └── types/
│   │       ├── styles/
│   │       └── main.tsx
│   │
│   └── api/
│       └── src/
│           ├── main.ts
│           ├── app.module.ts
│           ├── config/
│           ├── modules/
│           │   ├── seguridad/
│           │   ├── catalogos/
│           │   ├── demanda/
│           │   ├── disponibilidad/
│           │   ├── reglas-carga/
│           │   ├── asignaciones/
│           │   ├── revision-aprobacion/
│           │   ├── reportes/
│           │   └── auditoria/
│           ├── shared/
│           │   ├── guards/
│           │   ├── decorators/
│           │   ├── filters/
│           │   ├── interceptors/
│           │   ├── exceptions/
│           │   └── utils/
│           └── infrastructure/
│
├── database/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   ├── migrations/
│   │   └── seed/
│   ├── scripts/
│   └── documentation/
│
├── docs/
│   ├── arquitectura/
│   ├── requisitos/
│   ├── api/
│   ├── base-datos/
│   ├── seguridad/
│   └── despliegue/
│
├── infrastructure/
│   ├── docker/
│   ├── nginx/
│   └── scripts/
│
├── tests/
│   ├── integration/
│   ├── e2e/
│   └── performance/
│
├── .github/
│   └── workflows/
│
├── .env.example
├── .gitignore
├── docker-compose.yml
├── package.json
└── README.md
```
16.2 Estructura interna de módulo backend
Ejemplo para `asignaciones`:
```text
asignaciones/
├── domain/
│   ├── entities/
│   ├── value-objects/
│   ├── services/
│   ├── policies/
│   ├── events/
│   └── repositories/
│
├── application/
│   ├── use-cases/
│   ├── dto/
│   ├── ports/
│   └── mappers/
│
├── infrastructure/
│   ├── persistence/
│   ├── repositories/
│   └── adapters/
│
├── presentation/
│   ├── controllers/
│   ├── validators/
│   └── serializers/
│
└── asignaciones.module.ts
```
16.3 Reglas de organización
`domain` no importa NestJS ni Prisma.
`application` coordina el dominio y define puertos de entrada/salida.
`infrastructure` implementa los puertos.
`presentation` expone la API.
`shared` solo contiene utilidades realmente transversales.
No crear un `shared` que termine concentrando reglas de negocio.
Evitar dependencias circulares entre módulos.
No compartir entidades ORM como contratos de API.
Los DTO de entrada y salida deben ser explícitos.
16.4 Organización frontend
Cada módulo frontend debe contener páginas, componentes propios, hooks, servicios API, esquemas de validación y tipos. Los componentes reutilizables generales se ubican en `shared/components`.
La lógica de autorización del frontend solo controla la experiencia de usuario. La autorización real siempre se aplica en backend.
---
17. Flujos técnicos principales
17.1 Registrar una asignación
```mermaid
sequenceDiagram
    actor Operador
    participant Web as Frontend
    participant API as API NestJS
    participant UC as Caso de uso
    participant Dom as Dominio
    participant Repo as Repositorio
    participant DB as PostgreSQL
    participant Aud as Auditoría

    Operador->>Web: Registra asignación
    Web->>API: POST /asignaciones
    API->>API: Autenticar y autorizar
    API->>UC: Ejecutar caso de uso
    UC->>Dom: Validar reglas
    Dom-->>UC: Resultado de validación
    UC->>Repo: Guardar asignación
    Repo->>DB: Transacción
    DB-->>Repo: Confirmación
    UC->>Aud: Registrar operación
    UC-->>API: Resultado
    API-->>Web: Respuesta HTTP
    Web-->>Operador: Confirmación
```
El diagrama es conceptual. Si auditoría y asignación deben ser atómicas, ambas escrituras deben formar parte de la misma transacción o emplear un patrón transaccional definido.
17.2 Enviar propuesta a revisión
```mermaid
sequenceDiagram
    actor Operador
    participant API as API
    participant UC as Caso de uso
    participant Dom as Dominio
    participant DB as PostgreSQL

    Operador->>API: Enviar versión a revisión
    API->>API: Verificar permiso
    API->>UC: EnviarVersionARevision
    UC->>Dom: Validar estado y precondiciones
    Dom-->>UC: Transición permitida
    UC->>DB: Actualizar estado y registrar envío
    DB-->>UC: Commit
    UC-->>API: Resultado
    API-->>Operador: Versión enviada
```
17.3 Aprobar una versión
La operación debe verificar, como mínimo:
Identidad del usuario.
Permiso de aprobación.
Estado actual de la versión.
Existencia de revisión conforme, si es requisito institucional.
Ausencia de una decisión incompatible.
Integridad de la versión aprobada.
Registro de la decisión y auditoría.
La aprobación debe referenciar la versión exacta que se aprobó.
---
18. Arquitectura de reportes e indicadores
Los reportes deben consumir información mediante consultas controladas y contratos definidos.
18.1 Reportes previstos
Cobertura de demanda por periodo.
Carga lectiva por docente.
Asignaciones por asignatura y sección.
Alertas de incompatibilidad.
Estado de propuestas y versiones.
Resumen de revisión y aprobación.
Historial autorizado.
18.2 Consideraciones
Las consultas pesadas no deben bloquear operaciones transaccionales críticas.
Se debe paginar y filtrar.
Las exportaciones deben respetar permisos.
Los reportes históricos deben identificar el periodo y fecha de corte.
Si se implementan indicadores materializados, debe definirse la frecuencia de actualización.
No introducir un almacén analítico independiente sin justificarlo por volumen o necesidades de análisis.
---
19. Arquitectura de infraestructura y despliegue
19.1 Entornos
Se proponen tres ambientes:
Ambiente	Propósito	Datos
Desarrollo	Construcción y pruebas locales	Datos ficticios o anonimizados
QA / pruebas	Validación integrada y aceptación	Datos controlados
Producción	Operación institucional	Datos institucionales autorizados
19.2 Despliegue inicial candidato
```mermaid
flowchart TB
    INTERNET["Red institucional / Internet"]
    WAF["Controles perimetrales<br/>(según infraestructura TI)"]
    NGINX["Nginx / HTTPS"]
    WEB["Frontend React"]
    API["Backend NestJS"]
    DB[("PostgreSQL")]
    FILES["Almacenamiento documental"]
    BACKUP["Repositorio de respaldos"]
    MON["Monitoreo y logs"]

    INTERNET --> WAF
    WAF --> NGINX
    NGINX --> WEB
    NGINX --> API
    API --> DB
    API -.-> FILES
    DB --> BACKUP
    FILES -.-> BACKUP
    API --> MON
    NGINX --> MON
```
Este esquema no define una topología física final. La segmentación de red, alta disponibilidad, firewall, certificados, ubicación de respaldos y administración de servidores deben ser aprobados por TI.
19.3 Contenedores
Docker permite empaquetar los componentes con dependencias reproducibles. Docker Compose puede utilizarse en desarrollo y, si la operación lo permite, en un despliegue inicial controlado.
Kubernetes no se considera requisito inicial. Se evaluará solo si la escala, disponibilidad o política institucional justifican su complejidad.
19.4 Respaldos y recuperación
La política debe definir:
Frecuencia de respaldos.
Retención.
Cifrado.
Ubicación independiente.
Control de acceso.
Objetivos RPO y RTO aprobados.
Pruebas periódicas de restauración.
Procedimiento documentado de recuperación.
No se asignan valores RPO/RTO en este informe porque deben ser acordados con TI y los responsables del servicio.
---
20. Observabilidad y operación
20.1 Logging
Se recomienda logging estructurado con:
Fecha y hora.
Nivel.
Componente.
Identificador de correlación.
Operación.
Resultado.
Duración.
Error controlado, cuando exista.
No registrar contraseñas, tokens, secretos ni contenido sensible innecesario.
20.2 Métricas
Métricas técnicas candidatas:
Disponibilidad del servicio.
Latencia de API.
Tasa de errores.
Uso de CPU y memoria.
Conexiones de base de datos.
Consultas lentas.
Tiempo de generación de reportes.
Fallos de tareas asíncronas, si se incorporan.
20.3 Alertas
Las alertas deben responder a condiciones operativas accionables, por ejemplo:
Servicio no disponible.
Errores sostenidos.
Uso crítico de recursos.
Fallos de respaldo.
Saturación de conexiones.
Certificado TLS próximo a vencer.
Las herramientas concretas deben seleccionarse según las capacidades y estándares de TI.
---
21. Estrategia de pruebas arquitectónicas
Tipo	Alcance	Ejemplos
Unitarias de dominio	Entidades, políticas y servicios	Cálculo de horas, compatibilidad, solapamientos
Aplicación	Casos de uso y orquestación	Crear propuesta, enviar a revisión
Integración	Repositorios y base de datos	Restricciones, transacciones y migraciones
API	Contratos y autorización	Respuestas, errores y permisos por rol
E2E	Flujos completos	Propuesta, revisión, devolución y aprobación
Rendimiento	Capacidad y latencia	Listados, reportes y consultas concurrentes
Seguridad	Controles y vulnerabilidades	Acceso indebido, CSRF, XSS, inyección
Aceptación	Validación institucional	Reglas y procesos aprobados por usuarios responsables
21.1 Pruebas obligatorias para reglas críticas
No permitir asignación a docente incompatible.
Detectar solapamiento de horarios.
Validar límites configurados.
Evitar doble conteo de horas.
Bloquear edición de versiones en estados protegidos.
Impedir aprobación sin revisión requerida.
Restringir operaciones según rol y permiso.
Conservar el historial de versiones.
Evitar pérdida de cambios por concurrencia.
21.2 Pruebas de arquitectura
Se recomienda incorporar pruebas que verifiquen:
El dominio no importa frameworks ni ORM.
Los módulos no acceden directamente a repositorios internos de otros módulos.
No existen ciclos de dependencias.
Los controladores no contienen reglas de negocio.
Las entidades de persistencia no se exponen como contratos API.
---
22. Integración continua y entrega continua
Pipeline candidato:
Instalar dependencias con lockfile.
Ejecutar formato y análisis estático.
Ejecutar pruebas unitarias.
Ejecutar pruebas de integración.
Verificar migraciones.
Construir frontend y backend.
Analizar dependencias y vulnerabilidades.
Construir imágenes Docker.
Desplegar en QA.
Ejecutar pruebas de humo y E2E.
Solicitar aprobación de despliegue.
Desplegar a producción.
Verificar salud del servicio y registrar versión.
Las migraciones de producción deben revisarse y contar con estrategia de recuperación. No deben ejecutarse cambios destructivos sin análisis de impacto y respaldo verificado.
---
23. Escalabilidad y evolución arquitectónica
23.1 Primera etapa
Monolito modular.
PostgreSQL.
Índices y consultas optimizadas.
Paginación.
Caché solo si se justifica mediante mediciones.
Procesamiento síncrono para operaciones transaccionales.
23.2 Segunda etapa
Si las mediciones lo justifican:
Cola de trabajos para generación de reportes y notificaciones.
Almacenamiento documental especializado.
Caché para lecturas repetidas.
Optimización y separación de cargas de consulta.
Escalamiento horizontal de instancias backend.
23.3 Tercera etapa
Solo ante necesidades demostradas:
Réplicas de lectura.
Particionamiento de tablas.
Separación de módulos como servicios independientes.
Integración basada en eventos.
Plataforma de orquestación de contenedores.
La arquitectura debe crecer por evidencia de carga, límites de equipo y necesidades de disponibilidad, no por anticipación especulativa.
---
24. Riesgos arquitectónicos
Riesgo	Impacto	Mitigación
Módulos acoplados	Alto	Contratos, reglas de dependencia y pruebas arquitectónicas
Reglas académicas no validadas	Alto	Parametrización y aprobación institucional
Transacciones incompletas	Alto	Casos de uso transaccionales y pruebas de integración
Sobrescritura de versiones	Alto	Versionado y estados protegidos
Autorización solo en frontend	Muy alto	Validación de permisos en backend
Pérdida de evidencias	Alto	Auditoría, respaldos y retención
Complejidad prematura	Medio-alto	Evitar microservicios y herramientas no justificadas
Concurrencia no controlada	Alto	Control de concurrencia y pruebas
Dependencia de proveedor	Medio	Interfaces y evaluación de portabilidad
Reportes costosos	Medio	Paginación, índices y medición
---
25. Decisiones arquitectónicas registradas (ADR)
Las siguientes decisiones son propuestas iniciales. Se deben registrar como aprobadas solo después de validación del equipo y de TI.
ADR-001 – Monolito modular
Estado: Propuesto.
Contexto: Dominio institucional delimitado con transacciones relacionadas.
Decisión: Aplicación backend desplegable como una unidad y organizada en módulos.
Consecuencias positivas: menor complejidad operativa, transacciones más simples, modularidad interna.
Consecuencias negativas: despliegue conjunto y necesidad de disciplina modular.
Revisión: si aparecen necesidades de escalamiento o despliegue independiente.
ADR-002 – DDD y arquitectura hexagonal
Estado: Propuesto.
Contexto: Reglas académicas y procesos de aprobación requieren separación de lógica.
Decisión: Organizar cada módulo en dominio, aplicación, infraestructura y presentación.
Consecuencias positivas: dominio aislado, testabilidad y menor acoplamiento tecnológico.
Consecuencias negativas: mayor estructura y esfuerzo inicial.
Revisión: durante la prueba de concepto.
ADR-003 – PostgreSQL
Estado: Preseleccionado.
Contexto: Modelo de datos relacional con integridad y transacciones.
Decisión: PostgreSQL como base de datos principal.
Consecuencias positivas: relaciones, restricciones y consistencia transaccional.
Consecuencias negativas: requiere administración, respaldo y optimización.
Revisión: ante estándares institucionales incompatibles o necesidades justificadas.
ADR-004 – React + TypeScript y NestJS + TypeScript
Estado: Candidato.
Contexto: Aplicación web administrativa con API y módulos.
Decisión: Evaluar un stack TypeScript de extremo a extremo.
Consecuencias positivas: lenguaje compartido y tipado.
Consecuencias negativas: depende de la experiencia del equipo y de bibliotecas complementarias.
Revisión: prueba de concepto y evaluación de competencias.
ADR-005 – Prisma ORM
Estado: Candidato.
Contexto: Acceso tipado a PostgreSQL y migraciones.
Decisión: Evaluar Prisma para persistencia.
Consecuencias positivas: cliente tipado y flujo de migraciones.
Consecuencias negativas: consultas complejas y restricciones especiales pueden requerir SQL explícito.
Revisión: prueba con casos reales.
ADR-006 – API REST
Estado: Propuesto.
Contexto: Cliente web institucional y operaciones basadas en recursos.
Decisión: API REST versionada y documentada con OpenAPI.
Consecuencias positivas: simplicidad, interoperabilidad y documentación.
Consecuencias negativas: se deben diseñar consultas y respuestas eficientes.
Revisión: si aparecen clientes con necesidades de consulta sustancialmente distintas.
---
26. Decisiones pendientes de validación institucional
No se deben cerrar los siguientes puntos sin confirmación:
Tamaño y experiencia del equipo de desarrollo.
Estándares tecnológicos obligatorios de la UPLA.
Proveedor institucional de identidad, si existe.
Infraestructura de despliegue: centro de datos, nube o VPS.
Requisitos de disponibilidad.
RPO y RTO.
Volumen de docentes, asignaturas, secciones y usuarios concurrentes.
Integraciones con sistemas académicos existentes.
Procedimiento oficial de revisión y aprobación.
Topes, equivalencias y definición de hora lectiva.
Política de conservación de documentos y datos personales.
Requisitos de exportación y formatos oficiales.
Responsables de operación, monitoreo y soporte.
---
27. Plan de implementación arquitectónica
Fase 0 – Validación
Confirmar actores y permisos.
Validar flujo de revisión y aprobación.
Confirmar reglas institucionales.
Confirmar infraestructura y autenticación.
Validar stack con prueba de concepto.
Entregable: arquitectura base aprobada y decisiones ADR cerradas.
Fase 1 – Fundaciones
Crear repositorio y estructura.
Configurar frontend y backend.
Configurar PostgreSQL y migraciones.
Configurar autenticación y autorización.
Implementar logging, errores y auditoría base.
Configurar CI/CD y ambientes.
Entregable: plataforma técnica ejecutable y segura en ambiente de pruebas.
Fase 2 – Catálogos y demanda
Periodos, ciclos, asignaturas, docentes y secciones.
Componentes de sección.
Demanda académica y evidencias.
Entregable: datos base para el proceso de carga.
Fase 3 – Disponibilidad y reglas
Disponibilidad docente.
Perfiles y requisitos.
Reglas configurables de carga.
Validadores de compatibilidad y horarios.
Entregable: motor de validación del dominio.
Fase 4 – Asignaciones y versionado
Propuestas.
Versiones.
Asignaciones.
Cálculo de carga.
Detección de conflictos.
Entregable: propuesta de carga construible y verificable.
Fase 5 – Revisión, aprobación y reportes
Envío a revisión.
Observaciones y dictámenes.
Nueva versión.
Aprobación y rechazo.
Reportes, indicadores y exportaciones.
Entregable: flujo institucional completo.
Fase 6 – Endurecimiento y producción
Pruebas de seguridad.
Pruebas de rendimiento.
Restauración de respaldos.
Validación de aceptación.
Capacitación y documentación operativa.
Puesta en producción controlada.
Entregable: sistema validado y desplegado.
---
28. Criterios de aceptación de la arquitectura
La arquitectura estará lista para iniciar la implementación funcional cuando:
Los módulos y sus responsabilidades estén aprobados.
Los actores y permisos estén definidos.
El flujo de propuestas, revisión y aprobación esté validado.
Las reglas académicas críticas estén documentadas.
Las dependencias entre módulos estén establecidas.
El dominio no dependa de frameworks ni ORM.
Las transacciones críticas estén identificadas.
El esquema de persistencia esté alineado con el modelo lógico.
La autenticación y autorización estén diseñadas.
Los ambientes y respaldos estén definidos con TI.
Existan pruebas automatizadas para los flujos críticos.
Las decisiones arquitectónicas estén registradas.
---
29. Conclusiones
La propuesta más adecuada con la información disponible es una arquitectura de monolito modular con DDD y arquitectura hexagonal.
Esta arquitectura ofrece una separación clara de responsabilidades sin introducir complejidad distribuida prematura. Permite mantener las reglas académicas independientes de los frameworks, organizar los módulos de acuerdo con el dominio y proteger las operaciones críticas mediante transacciones, versionado y auditoría.
La propuesta de stack es React + TypeScript, NestJS + TypeScript, PostgreSQL y Prisma, con REST/OpenAPI y despliegue inicial en contenedores. La selección final depende de la experiencia del equipo, los estándares de TI y la infraestructura aprobada.
La prioridad arquitectónica no es maximizar el número de tecnologías, sino garantizar que las reglas de carga lectiva, las asignaciones, las revisiones y las aprobaciones sean correctas, trazables, seguras y mantenibles.
---
30. Referencias técnicas
Documentación oficial recomendada para validar las decisiones de implementación:
C4 Model. The C4 model for visualising software architecture. https://c4model.com/
NestJS. Documentation. https://docs.nestjs.com/
React. React Documentation. https://react.dev/
TypeScript. The TypeScript Handbook. https://www.typescriptlang.org/docs/
PostgreSQL. PostgreSQL Documentation. https://www.postgresql.org/docs/
Prisma. Prisma ORM Documentation. https://www.prisma.io/docs
Docker. Docker Documentation. https://docs.docker.com/
OpenAPI Initiative. OpenAPI Specification. https://spec.openapis.org/oas/latest.html
OWASP Foundation. Application Security Verification Standard. https://owasp.org/www-project-application-security-verification-standard/
Microsoft. Microservices Architecture. https://learn.microsoft.com/en-us/azure/architecture/guide/architecture-styles/microservices
Las referencias describen conceptos y capacidades técnicas. La selección recomendada en este informe es una evaluación aplicada al caso UPLA y debe validarse mediante prueba de concepto y aprobación institucional.
---
Anexo A. Glosario
Término	Definición
Monolito modular	Aplicación desplegada como unidad con módulos de negocio separados.
Microservicio	Servicio autónomo con despliegue y ciclo de vida independientes.
DDD	Diseño de software centrado en el dominio y su lenguaje.
Arquitectura hexagonal	Separación del núcleo de negocio y mecanismos externos mediante puertos y adaptadores.
Clean Architecture	Organización de capas con dependencias dirigidas hacia el núcleo.
Agregado	Límite de consistencia del modelo de dominio.
Entidad	Objeto del dominio con identidad propia.
Objeto de valor	Objeto definido por sus atributos y sin identidad independiente.
Puerto	Contrato que define una interacción del núcleo con el exterior.
Adaptador	Implementación de un puerto para una tecnología o mecanismo concreto.
RBAC	Control de acceso basado en roles.
API REST	Interfaz basada en recursos y operaciones HTTP.
ORM	Herramienta para facilitar el acceso a datos relacionales desde objetos.
CI/CD	Integración continua y entrega o despliegue continuo.
RPO	Punto objetivo de recuperación de datos.
RTO	Tiempo objetivo de recuperación del servicio.
Anexo B. Relación con el diseño de base de datos
La arquitectura utiliza el modelo lógico de datos como referencia, pero no reemplaza el documento de diseño de base de datos.
La implementación deberá mantener consistencia entre:
Módulos y propiedad lógica de datos.
Entidades de dominio y modelo relacional.
Versiones de propuestas y asignaciones.
Revisiones y aprobaciones.
Auditoría.
Restricciones de integridad y transacciones.
Los cambios de esquema deben realizarse mediante migraciones versionadas y revisadas.
Anexo C. Alcance y limitaciones
Este documento presenta una arquitectura propuesta. No contiene todavía:
Diseño físico definitivo con todos los scripts SQL.
Contrato OpenAPI completo.
Diagrama de clases definitivo.
Modelo de amenazas detallado.
Topología de red aprobada.
Configuración final de producción.
Matriz institucional definitiva de roles y permisos.
Parámetros académicos oficiales.
Estos artefactos se desarrollarán después de validar los requerimientos, las políticas institucionales y las decisiones registradas en este informe.