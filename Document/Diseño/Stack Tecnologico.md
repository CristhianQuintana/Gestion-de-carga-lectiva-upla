INFORME TECNOLÓGICO
Evaluación preliminar del stack, arquitectura de software y estructura del proyecto
Sistema: Sistema Web de Gestión de Carga Lectiva Docente  
Institución: Facultad de Medicina Humana – Universidad Peruana Los Andes (UPLA)  
Versión: 1.0 – Evaluación preliminar  
Estado: Propuesta técnica sujeta a validación institucional  
Fecha: Noviembre de 2026
---
1. Resumen ejecutivo
Este informe evalúa las alternativas tecnológicas y arquitectónicas para desarrollar el Sistema Web de Gestión de Carga Lectiva Docente de la Facultad de Medicina Humana de la UPLA.
El sistema debe administrar información académica, demanda de asignaturas y secciones, disponibilidad y perfiles docentes, propuestas de carga, asignaciones, revisión, aprobación, reportes y trazabilidad. El dominio exige consistencia transaccional, control de acceso por responsabilidades y conservación del historial de versiones.
Como hipótesis técnica inicial, se recomienda evaluar y validar la siguiente combinación:
Frontend: React + TypeScript.
Backend: NestJS + TypeScript.
Persistencia: PostgreSQL.
Acceso a datos: Prisma ORM, manteniendo la posibilidad de utilizar SQL explícito para consultas complejas.
Arquitectura: monolito modular con límites de dominio, aplicando principios de DDD y arquitectura hexagonal/Clean Architecture dentro de los módulos.
Comunicación: API REST documentada con OpenAPI.
Despliegue: contenedores Docker en un entorno Linux, detrás de un proxy inverso como Nginx.
Pruebas: pruebas unitarias, integración, API y extremo a extremo.
Control de versiones y entrega: Git y pipeline CI/CD.
Esta selección no constituye una decisión irrevocable. Debe contrastarse con la experiencia del equipo, los estándares tecnológicos de la universidad, la infraestructura disponible, las políticas de seguridad y los requisitos de integración institucional.
La recomendación arquitectónica inicial es no comenzar con microservicios. El dominio está delimitado y sus procesos requieren transacciones relacionadas entre asignaciones, versiones, revisiones y aprobaciones. Un monolito modular permite separar responsabilidades sin introducir desde el inicio la complejidad de despliegues múltiples, comunicación distribuida y consistencia eventual.
---
2. Antecedentes y contexto del sistema
El sistema tiene como propósito apoyar la gestión de la carga lectiva docente de la Facultad de Medicina Humana. Su alcance funcional considerado para esta evaluación comprende:
Administración de usuarios, roles y permisos.
Gestión de periodos académicos, ciclos, asignaturas, docentes y secciones.
Registro de demanda académica y componentes de sección.
Registro de disponibilidad y perfiles docentes.
Configuración y aplicación de reglas de carga lectiva.
Elaboración de propuestas y asignaciones docentes.
Validación de incompatibilidades, solapamientos y límites.
Gestión de versiones de propuestas.
Revisión, observación, devolución y aprobación.
Reportes de cobertura, carga docente e indicadores.
Auditoría y conservación de evidencias.
2.1 Características que condicionan la tecnología
Integridad relacional: las asignaciones dependen de docentes, secciones, componentes, periodos y versiones de propuestas.
Consistencia transaccional: las operaciones críticas deben persistir completamente o revertirse.
Trazabilidad: debe poder identificarse quién realizó cada operación, cuándo y sobre qué versión.
Control de acceso: los permisos dependen del rol y de la etapa del proceso.
Reglas configurables: ciertos topes, equivalencias horarias y criterios deben validarse con la institución antes de codificarse como reglas definitivas.
Evolución controlada: los cambios del procedimiento académico no deben obligar a reescribir todo el sistema.
Interfaz administrativa: se requieren formularios, tablas, filtros, validaciones y reportes.
---
3. Objetivos de la evaluación tecnológica
3.1 Objetivo general
Determinar una propuesta tecnológica y arquitectónica que permita construir un sistema seguro, mantenible, escalable y coherente con los procesos de gestión de carga lectiva docente de la UPLA.
3.2 Objetivos específicos
Comparar alternativas de arquitectura de aplicación.
Evaluar tecnologías candidatas para frontend y backend.
Definir una estrategia de persistencia y acceso a datos.
Establecer criterios iniciales de seguridad, pruebas y despliegue.
Proponer una organización de carpetas alineada con los límites del dominio.
Identificar riesgos, decisiones pendientes y criterios para validar la propuesta.
---
4. Criterios de evaluación
Las alternativas deben analizarse con criterios relacionados con el problema institucional, no únicamente por popularidad o tendencias.
Criterio	Importancia	Aspecto evaluado
Adecuación funcional	Alta	Soporte para formularios, flujos, asignaciones, revisión y aprobación.
Integridad de datos	Muy alta	Transacciones, claves, restricciones y consistencia.
Seguridad	Muy alta	Autenticación, autorización, protección de sesiones y auditoría.
Mantenibilidad	Alta	Modularidad, separación de responsabilidades y facilidad de cambio.
Testabilidad	Alta	Facilidad para probar reglas, servicios, API y flujos completos.
Productividad	Alta	Tiempo de desarrollo, herramientas y curva de aprendizaje.
Escalabilidad	Media-alta	Capacidad de crecimiento sin sobredimensionar la solución inicial.
Operabilidad	Alta	Facilidad de despliegue, monitoreo, respaldo y recuperación.
Coste total	Media-alta	Licencias, infraestructura, capacitación y mantenimiento.
Ecosistema y soporte	Media-alta	Madurez, documentación, comunidad y continuidad tecnológica.
La importancia indicada es cualitativa y debe confirmarse con el equipo del proyecto y la oficina de TI.
---
5. Evaluación de arquitectura de software
5.1 Monolito tradicional
Una aplicación monolítica se construye y despliega como una unidad. Puede ser adecuada para sistemas de tamaño pequeño o mediano, pero si no se establecen límites internos puede acumular dependencias y responsabilidades mezcladas.
Ventajas
Despliegue y operación sencillos.
Comunicación interna directa.
Transacciones dentro de una misma base de datos.
Menor infraestructura inicial.
Desventajas
Riesgo de alto acoplamiento si no se aplican módulos y reglas de dependencia.
Una modificación puede afectar componentes no relacionados.
Escalamiento y despliegue se realizan sobre la aplicación completa.
Evaluación para el sistema: viable únicamente si se acompaña de una organización modular estricta. No se recomienda una estructura basada en controladores, servicios y modelos globales sin límites de dominio.
5.2 Monolito modular
Es una aplicación desplegable como una unidad, pero organizada en módulos de negocio con responsabilidades y contratos explícitos.
Ventajas
Mantiene la simplicidad operativa de un despliegue único.
Permite separar dominios funcionales.
Facilita transacciones ACID en operaciones relacionadas.
Reduce la complejidad de red y observabilidad distribuida.
Permite probar cada módulo y controlar sus dependencias.
Deja abierta la posibilidad de extraer un módulo en el futuro.
Desventajas
Requiere disciplina para evitar dependencias circulares y acceso indiscriminado a datos de otros módulos.
No permite desplegar cada módulo de forma independiente.
El escalamiento se realiza inicialmente sobre la aplicación completa.
Evaluación para el sistema: alternativa recomendada para la primera versión. Los módulos pueden representar seguridad, catálogos, demanda, disponibilidad, asignaciones, revisión y reportes.
5.3 Microservicios
Los microservicios dividen la solución en servicios autónomos que pueden desplegarse y escalarse de manera independiente. Cada servicio debe tener una responsabilidad clara y una estrategia explícita de comunicación y propiedad de datos.
Ventajas
Despliegue independiente por servicio.
Escalamiento diferenciado de componentes con cargas distintas.
Autonomía de equipos y ciclos de entrega.
Aislamiento parcial de fallos cuando se diseña correctamente.
Desventajas
Mayor complejidad de infraestructura, monitoreo y despliegue.
Comunicación de red y gestión de fallos entre servicios.
Consistencia distribuida y transacciones entre servicios más difíciles.
Necesidad de autenticación servicio a servicio, trazas distribuidas y gestión de contratos.
Mayor coste operativo y de capacitación.
Evaluación para el sistema: no se justifica como arquitectura inicial con la información disponible. Podría reconsiderarse si aparecen necesidades comprobables de escalamiento independiente, equipos autónomos, integraciones con ciclos de vida separados o cargas operativas muy diferentes.
5.4 Serverless
La arquitectura serverless ejecuta funciones o servicios administrados bajo demanda.
Ventajas
Menor administración de ciertos componentes de infraestructura.
Escalamiento administrado por el proveedor.
Puede ser útil para tareas eventuales o procesamiento desacoplado.
Desventajas
Dependencia del proveedor y de sus servicios.
Límites de ejecución, concurrencia y configuración según plataforma.
Puede complicar procesos transaccionales prolongados o dependientes de estado.
Costes y comportamiento pueden ser menos previsibles sin modelar la carga.
Evaluación para el sistema: no se recomienda como arquitectura principal inicial. Puede considerarse posteriormente para tareas puntuales, como procesamiento de documentos o notificaciones, si la infraestructura institucional lo permite.
5.5 Matriz comparativa de arquitecturas
Criterio	Monolito tradicional	Monolito modular	Microservicios	Serverless
Simplicidad inicial	Alta	Alta-media	Baja	Media
Separación de dominios	Variable	Alta si se aplica disciplina	Alta por servicio	Variable
Transacciones relacionadas	Sencillas	Sencillas dentro del módulo/aplicación	Más complejas	Depende del diseño
Despliegue independiente	No	No	Sí	Por función
Operación inicial	Baja complejidad	Baja-media	Alta complejidad	Media
Adecuación al alcance actual	Media	Alta	Baja-media	Media-baja
Recomendación	No preferido sin modularidad	Recomendado	Posponer	Uso selectivo futuro
5.6 Arquitectura recomendada
Se propone un monolito modular con arquitectura hexagonal/Clean Architecture aplicada dentro de cada módulo, apoyado por principios de Domain-Driven Design (DDD).
Esto combina dos niveles distintos:
Arquitectura de despliegue: una aplicación backend desplegable como una unidad.
Arquitectura interna: módulos de negocio con capas y dependencias controladas.
No debe confundirse DDD con una arquitectura de despliegue ni Clean Architecture con una tecnología específica. Son enfoques de diseño que pueden aplicarse dentro de un monolito modular.
5.7 Reglas arquitectónicas obligatorias
Cada módulo debe tener una responsabilidad de negocio identificable.
Los módulos no deben acceder directamente a las tablas internas de otros módulos.
La comunicación entre módulos debe realizarse mediante interfaces, servicios de aplicación o eventos internos definidos.
Las reglas de negocio deben residir en el dominio o en servicios de aplicación, no en controladores HTTP.
Los controladores deben limitarse a recibir solicitudes, validar el contrato de entrada y delegar la operación.
Las operaciones críticas deben ejecutarse dentro de transacciones.
No se deben crear microservicios únicamente para separar carpetas.
Las dependencias entre módulos deben ser explícitas y unidireccionales cuando sea posible.
Las reglas institucionales variables deben configurarse y versionarse cuando corresponda.
Las operaciones relevantes deben generar evidencia de auditoría.
---
6. Evaluación del stack tecnológico
6.1 Frontend
Alternativa A: React + TypeScript
React permite construir interfaces mediante componentes reutilizables. TypeScript añade tipado estático y facilita mantener contratos entre componentes, formularios y respuestas de API.
Ventajas
Ecosistema amplio para tablas, formularios, gráficos y componentes administrativos.
Composición de interfaces por componentes.
Integración con bibliotecas de formularios, validación y gestión de datos remotos.
TypeScript permite detectar errores de tipos durante el desarrollo.
Flexibilidad para organizar la aplicación por módulos funcionales.
Desventajas
Requiere seleccionar y mantener bibliotecas complementarias.
La arquitectura de carpetas y convenciones debe definirse en el proyecto.
La flexibilidad puede producir inconsistencias si no se establecen estándares.
Alternativa B: Angular
Angular ofrece un framework más integrado, con soluciones oficiales para enrutamiento, formularios, inyección de dependencias y otras capacidades.
Ventajas
Convenciones y estructura más prescriptivas.
Herramientas integradas para formularios y navegación.
TypeScript como parte central del ecosistema.
Puede ser conveniente para equipos que prefieren un framework integral.
Desventajas
Mayor cantidad de conceptos y convenciones que aprender.
Puede resultar más estructurado de lo necesario para un equipo pequeño.
La productividad depende de la experiencia previa del equipo.
Comparación frontend
Criterio	React + TypeScript	Angular
Flexibilidad	Alta	Media
Estructura integrada	Requiere definir convenciones	Alta
Ecosistema	Muy amplio	Amplio e integrado
Formularios complejos	Mediante bibliotecas	Capacidades integradas
Curva de aprendizaje	Media	Media-alta
Adecuación al sistema	Alta	Alta
Recomendación preliminar: React + TypeScript, si el equipo tiene experiencia suficiente y adopta una estructura modular y estándares comunes. Angular también es una alternativa sólida; la decisión final debe considerar la experiencia real del equipo y las políticas institucionales.
6.2 Backend
Alternativa A: NestJS + TypeScript
NestJS es un framework para aplicaciones Node.js que incorpora módulos, inyección de dependencias, controladores, proveedores, guards, pipes, interceptores y herramientas de pruebas.
Ventajas
Organización modular nativa.
TypeScript de extremo a extremo si se combina con React.
Inyección de dependencias.
Guards para autorización y protección de rutas.
Integración con validación, documentación OpenAPI, colas y herramientas de observabilidad.
Adecuado para estructurar capas y límites de dominio.
Desventajas
Requiere disciplina para evitar servicios demasiado grandes y módulos acoplados.
El equipo debe conocer TypeScript y el ecosistema Node.js.
Algunas decisiones de persistencia y validación dependen de bibliotecas complementarias.
Alternativa B: Laravel
Laravel es un framework PHP con convenciones y herramientas integradas para rutas, middleware, validación, autenticación, ORM, colas y pruebas.
Ventajas
Productividad elevada para aplicaciones administrativas y CRUD.
Eloquent ORM y migraciones integradas.
Ecosistema maduro.
Herramientas para colas, autenticación, validación y pruebas.
Alternativa adecuada si el equipo domina PHP.
Desventajas
Si el equipo trabaja principalmente con TypeScript, introduce otro lenguaje y ecosistema.
Es necesario diseñar explícitamente los límites de dominio y las capas para evitar lógica concentrada en controladores o modelos.
Alternativa C: Spring Boot
Spring Boot es una alternativa del ecosistema Java, especialmente relevante en entornos institucionales o empresariales con experiencia en Java.
Ventajas
Ecosistema maduro para aplicaciones empresariales.
Amplias capacidades de seguridad, persistencia, transacciones y pruebas.
Adecuado para dominios complejos y sistemas de larga vida útil.
Desventajas
Puede requerir mayor inversión inicial de configuración y aprendizaje si el equipo no domina Java.
El desarrollo puede ser más pesado que alternativas más ligeras para un MVP, dependiendo de la experiencia del equipo.
Comparación backend
Criterio	NestJS	Laravel	Spring Boot
Lenguaje principal	TypeScript	PHP	Java
Modularidad	Nativa mediante módulos	Mediante organización y proveedores	Mediante configuración y módulos
Productividad CRUD	Alta	Muy alta	Alta
Tipado estático	Sí, TypeScript	Parcial según herramientas/estilo	Sí
Ecosistema empresarial	Amplio	Amplio	Muy amplio
Continuidad con React + TypeScript	Alta	Menor	Menor
Adecuación al sistema	Alta	Alta	Alta
Recomendación preliminar: NestJS + TypeScript, condicionado a que el equipo tenga competencia en TypeScript/Node.js. Laravel puede ser preferible si el equipo ya tiene experiencia productiva en PHP; Spring Boot debe considerarse si la universidad tiene estándares Java o infraestructura especializada para ese ecosistema.
6.3 Base de datos
PostgreSQL
Se recomienda PostgreSQL como candidato principal porque el dominio es altamente relacional y exige integridad, restricciones y transacciones.
Ventajas
Base de datos relacional con soporte transaccional.
Claves primarias y foráneas, restricciones `UNIQUE`, `CHECK` y `NOT NULL`.
Índices y mecanismos para consultas complejas.
Adecuada para conservar relaciones entre periodos, asignaturas, docentes, propuestas, versiones y asignaciones.
Soporta crecimiento mediante optimización, índices y estrategias de particionamiento cuando sean necesarias.
Consideraciones
El diseño lógico debe evitar duplicidad y definir correctamente las claves.
Las reglas críticas deben protegerse en la base de datos cuando sea viable, además de validarse en la aplicación.
Deben planificarse respaldos, recuperación y pruebas de restauración.
Recomendación: PostgreSQL como motor principal. No se recomienda introducir MongoDB como base transaccional principal porque el modelo de información y las relaciones del sistema son predominantemente relacionales. Una base documental solo tendría sentido ante un requerimiento independiente y justificado.
6.4 ORM y acceso a datos
Prisma ORM
Ventajas
Esquema declarativo.
Tipos generados para TypeScript.
Migraciones y cliente de acceso a datos.
Integración con PostgreSQL.
Riesgos y controles
No debe ocultar el comportamiento SQL en consultas complejas.
Las migraciones deben revisarse antes de producción.
Debe comprobarse el soporte de las restricciones y operaciones específicas requeridas.
Las transacciones deben delimitarse en los casos de uso correspondientes.
TypeORM
Es una alternativa integrada con TypeScript y NestJS. Puede ser apropiada si el equipo tiene experiencia con entidades y patrones de persistencia orientados a objetos.
Decisión preliminar
Prisma es el candidato inicial por su experiencia de desarrollo tipada y flujo de migraciones. La elección debe validarse mediante una prueba de concepto con consultas reales del sistema, transacciones, restricciones y reportes. El ORM no sustituye el conocimiento de SQL ni el diseño relacional.
---
7. Stack tecnológico preliminar propuesto
Capa	Tecnología propuesta	Estado
Lenguaje frontend	TypeScript	Recomendado
Framework frontend	React	Candidato principal
UI	Biblioteca de componentes accesibles y consistente	Por seleccionar
Formularios	React Hook Form	Candidato
Validación frontend	Zod	Candidato
Gestión de datos remotos	TanStack Query	Candidato
Backend	NestJS	Candidato principal
Lenguaje backend	TypeScript	Recomendado si se confirma NestJS
API	REST + OpenAPI	Recomendado
Base de datos	PostgreSQL	Recomendado
ORM	Prisma	Candidato principal
Autenticación	Sesión segura o tokens según cliente e infraestructura	Pendiente de diseño
Autorización	RBAC con permisos explícitos y validación en servidor	Recomendado
Pruebas backend	Jest o Vitest + Supertest	Por validar
Pruebas frontend	Vitest + Testing Library	Candidato
Pruebas E2E	Playwright	Candidato
Contenedores	Docker	Recomendado
Proxy inverso	Nginx	Candidato
CI/CD	Pipeline de integración y despliegue	Recomendado
Control de versiones	Git	Recomendado
Monitoreo	Logs estructurados, métricas y alertas	Necesario
Documentación API	OpenAPI/Swagger	Recomendado
Las bibliotecas complementarias se deben fijar en versiones compatibles y mantenidas al momento de iniciar el desarrollo. No se deben adoptar dependencias por moda ni añadir herramientas que no resuelvan una necesidad concreta.
---
8. Diseño arquitectónico interno
8.1 Capas propuestas
Se propone organizar cada módulo con las siguientes responsabilidades:
Presentación: controladores HTTP, DTO, validación de entrada y serialización.
Aplicación: casos de uso, coordinación de operaciones y límites transaccionales.
Dominio: entidades, objetos de valor, reglas y políticas de negocio.
Infraestructura: repositorios concretos, ORM, correo, almacenamiento, reloj y servicios externos.
8.2 Flujo de una solicitud
Ejemplo: registrar una asignación docente.
El usuario envía la solicitud desde el frontend.
El backend autentica la sesión o credencial.
El mecanismo de autorización verifica que el usuario tenga permiso.
El controlador valida el formato del DTO.
El caso de uso obtiene los datos necesarios.
El dominio valida disponibilidad, perfil, periodo, reglas y conflictos.
El repositorio persiste la operación dentro de una transacción.
Se registra la auditoría de la operación.
El backend devuelve una respuesta controlada.
El frontend actualiza la vista y presenta el resultado.
8.3 Diagrama de arquitectura lógica
```mermaid
flowchart TB
    U[Usuarios institucionales] --> FE[Frontend React + TypeScript]
    FE --> API[API REST - NestJS]
    API --> AUTH[Autenticación y autorización]
    API --> APP[Casos de uso]
    APP --> DOM[Dominio y reglas de negocio]
    APP --> PORTS[Interfaces de repositorios]
    PORTS --> INFRA[Adaptadores de infraestructura]
    INFRA --> DB[(PostgreSQL)]
    INFRA --> LOG[Auditoría y logs]
    INFRA --> FILES[Almacenamiento de documentos]
```
El diagrama representa una separación lógica. No implica que cada bloque deba ejecutarse como proceso o servicio independiente.
8.4 Módulos de negocio propuestos
Módulo	Responsabilidad
Seguridad	Usuarios, roles, permisos y sesiones.
Catálogos académicos	Periodos, ciclos, asignaturas, docentes y secciones.
Demanda académica	Demanda, componentes y cobertura requerida.
Disponibilidad docente	Disponibilidad, perfiles y evidencias.
Reglas de carga	Parámetros, límites y políticas institucionales.
Asignaciones	Propuestas de distribución y validaciones.
Revisión y aprobación	Versiones, dictámenes, observaciones y decisiones.
Reportes e indicadores	Cobertura, carga, alertas y exportaciones.
Auditoría	Registro de operaciones y trazabilidad.
Los módulos pueden compartir la misma instancia de PostgreSQL en la primera etapa, pero deben respetar la propiedad lógica de sus datos y evitar dependencias directas no controladas.
---
9. Estructura de carpetas propuesta
Se propone separar frontend y backend en un repositorio único durante la primera etapa. Esta organización facilita coordinar contratos, documentación y despliegues sin exigir una arquitectura de microservicios.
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
│           │   ├── database/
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
├── README.md
└── package.json
```
9.1 Estructura interna de un módulo backend
Cada módulo debe mantener su propia organización interna. Ejemplo para asignaciones:
```text
asignaciones/
├── domain/
│   ├── entities/
│   ├── value-objects/
│   ├── services/
│   ├── policies/
│   └── repositories/
│
├── application/
│   ├── use-cases/
│   ├── dto/
│   └── ports/
│
├── infrastructure/
│   ├── persistence/
│   ├── repositories/
│   └── mappers/
│
├── presentation/
│   ├── controllers/
│   └── validators/
│
└── asignaciones.module.ts
```
Regla: el dominio no debe depender de NestJS, Prisma ni del protocolo HTTP. La infraestructura implementa las interfaces definidas para persistencia y servicios externos. La aplicación coordina los casos de uso.
9.2 Estructura interna del frontend
Cada módulo del frontend debe contener sus páginas, componentes específicos, hooks, servicios API, esquemas de validación y tipos. Los componentes reutilizables globales deben residir en `shared`.
No se deben crear carpetas genéricas con cientos de archivos sin relación funcional. Tampoco se deben duplicar componentes globales dentro de cada módulo.
---
10. Seguridad de la solución
La seguridad debe diseñarse desde el inicio y aplicarse en frontend, backend, base de datos e infraestructura.
10.1 Autenticación
Utilizar HTTPS en todos los entornos expuestos.
Aplicar hash de contraseñas con un algoritmo robusto y parámetros vigentes.
Implementar políticas de recuperación de cuenta seguras.
Proteger sesiones y cookies con atributos adecuados (`HttpOnly`, `Secure` y `SameSite`) cuando se utilicen cookies.
Definir expiración, renovación y revocación de sesiones.
Evaluar integración con el proveedor institucional de identidad si existe.
No se debe elegir JWT por defecto. Para una aplicación web institucional del mismo origen, las sesiones seguras mediante cookies pueden simplificar la revocación y reducir exposición de credenciales. Si se requieren clientes móviles o integraciones externas, debe evaluarse un esquema de tokens apropiado.
10.2 Autorización
Se recomienda RBAC (Role-Based Access Control) complementado con permisos específicos.
Roles de referencia del análisis funcional:
Administrador del sistema.
Operador de carga lectiva.
Responsable académico/revisor.
Autoridad aprobadora.
Docente.
Consulta institucional/auditor.
La autorización debe validarse en el backend. Ocultar botones en el frontend no constituye un control de seguridad.
10.3 Seguridad de datos
Validar entradas en servidor.
Utilizar consultas parametrizadas y ORM correctamente.
Aplicar principio de mínimo privilegio.
Separar credenciales por entorno.
No almacenar secretos en el repositorio.
Registrar acciones sensibles.
Proteger exportaciones y documentos.
Definir retención y acceso a evidencias.
Ejecutar respaldos y probar su restauración.
Aplicar controles contra CSRF, XSS, inyección, fuerza bruta y abuso de API según el mecanismo de autenticación y exposición.
10.4 Auditoría
Registrar como mínimo:
Usuario que ejecuta la acción.
Acción realizada.
Entidad y registro afectados.
Fecha y hora.
Resultado.
Identificador de correlación de la solicitud cuando corresponda.
Valores anteriores y posteriores cuando sea necesario y legalmente permitido.
La auditoría no debe almacenar contraseñas, tokens, secretos ni información sensible innecesaria.
---
11. Persistencia, transacciones y consistencia
11.1 Principios
PostgreSQL será la fuente principal de verdad.
Las relaciones se implementarán con claves foráneas.
Las restricciones `UNIQUE`, `CHECK` y `NOT NULL` protegerán invariantes de datos.
Las operaciones críticas utilizarán transacciones.
Los índices se crearán a partir de consultas y patrones de acceso reales.
Las migraciones serán versionadas y revisadas.
Los datos históricos relevantes no se sobrescribirán sin conservar la trazabilidad.
11.2 Casos que requieren transacción
Crear una propuesta y su primera versión.
Registrar una asignación y sus bloques horarios.
Enviar una versión a revisión y cambiar su estado.
Registrar un dictamen y generar una nueva versión cuando corresponda.
Aprobar una versión y cerrar su ciclo de aprobación.
Registrar cambios críticos y su evidencia de auditoría.
11.3 Reglas críticas
No aprobar una propuesta que no haya completado la revisión requerida.
No modificar directamente una versión que se encuentre bloqueada por revisión o aprobación.
Las correcciones deben generar una nueva versión cuando el flujo institucional así lo establezca.
Evitar asignaciones duplicadas.
Detectar solapamientos horarios.
Validar disponibilidad y perfil docente.
Evitar doble conteo de horas.
Aplicar topes solo cuando estén definidos y validados por la institución.
Las validaciones deben combinar lógica de dominio y restricciones de base de datos. Las restricciones SQL no sustituyen las reglas de negocio que requieren consultar múltiples registros o interpretar el flujo académico.
---
12. API y comunicación
Se propone una API REST versionada, por ejemplo:
```text
/api/v1/autenticacion
/api/v1/usuarios
/api/v1/periodos
/api/v1/asignaturas
/api/v1/docentes
/api/v1/secciones
/api/v1/demandas
/api/v1/disponibilidades
/api/v1/propuestas
/api/v1/versiones
/api/v1/asignaciones
/api/v1/revisiones
/api/v1/aprobaciones
/api/v1/reportes
/api/v1/auditoria
```
12.1 Convenciones
Usar nombres de recursos consistentes.
Utilizar métodos HTTP según su semántica.
Definir códigos de respuesta y errores uniformes.
Validar DTO en el backend.
Incorporar paginación, filtros y ordenamiento en listados.
Evitar respuestas con datos innecesarios.
Documentar contratos mediante OpenAPI.
Versionar cambios incompatibles.
REST es suficiente para el alcance inicial. GraphQL no se considera necesario salvo que aparezca una necesidad clara de consultas altamente variables desde múltiples clientes.
---
13. Infraestructura y despliegue
13.1 Entorno propuesto
Sistema operativo de servidor: distribución Linux soportada por la universidad.
Contenedores: Docker.
Orquestación inicial: Docker Compose, si la infraestructura y criticidad lo permiten.
Proxy inverso: Nginx.
Base de datos: PostgreSQL.
Backend: contenedor NestJS.
Frontend: archivos estáticos servidos mediante Nginx o infraestructura web equivalente.
Certificados: TLS administrado según política institucional.
Respaldos: automatizados, cifrados y con pruebas periódicas de restauración.
Kubernetes no debe introducirse automáticamente. Su adopción requiere justificar la necesidad de orquestación avanzada, alta disponibilidad, escalamiento y operación especializada.
13.2 Ambientes
Se deben separar al menos:
Desarrollo: trabajo local y pruebas tempranas.
Pruebas/QA: validación integrada con datos controlados.
Producción: operación institucional.
Los datos personales reales no deben copiarse a desarrollo sin autorización y controles de anonimización.
13.3 CI/CD
Pipeline recomendado:
Instalar dependencias de forma reproducible.
Ejecutar análisis estático y formato.
Ejecutar pruebas unitarias.
Ejecutar pruebas de integración.
Construir frontend y backend.
Analizar dependencias y vulnerabilidades.
Construir imágenes de contenedor.
Desplegar en ambiente de pruebas.
Ejecutar pruebas de humo y E2E.
Aprobar despliegue a producción según el procedimiento institucional.
---
14. Estrategia de pruebas y calidad
Nivel	Objetivo	Ejemplos
Unitarias	Verificar reglas aisladas	Cálculo de horas, límites y políticas.
Integración	Verificar interacción con persistencia y módulos	Crear propuesta, asignar docente y guardar versión.
API	Validar contratos HTTP y autorización	Permisos por rol, validación de DTO y errores.
E2E	Verificar flujos completos	Elaboración, revisión, devolución y aprobación.
Rendimiento	Identificar cuellos de botella	Reportes, listados y consultas de carga.
Seguridad	Detectar vulnerabilidades	Control de acceso, inyección, XSS, CSRF y dependencias.
Aceptación	Confirmar adecuación institucional	Validación con operadores y autoridades.
Los porcentajes de cobertura deben definirse como indicadores de calidad, no como sustitutos de pruebas significativas. Se recomienda priorizar cobertura de reglas críticas y flujos de aprobación.
---
15. Escalabilidad y evolución
La escalabilidad se abordará progresivamente:
Etapa inicial
Monolito modular.
PostgreSQL.
Índices adecuados.
Paginación y filtros.
Caché solo si las mediciones lo justifican.
Procesamiento síncrono para operaciones transaccionales.
Etapa de crecimiento
Colas para tareas no críticas y de larga duración, como generación de reportes o notificaciones.
Almacenamiento de documentos separado de la base de datos, con metadatos en PostgreSQL.
Métricas, trazas y monitoreo.
Optimización de consultas y recursos.
Etapa avanzada
Escalamiento horizontal de la aplicación cuando sea necesario.
Réplicas de lectura o estrategias de base de datos según evidencia de carga.
Separación de servicios únicamente si existe un límite de dominio estable y una necesidad operativa demostrable.
No se recomienda introducir Redis, Kafka, Kubernetes o microservicios en la primera versión sin un caso de uso, requisito de capacidad y responsable operativo definidos.
---
16. Riesgos tecnológicos y mitigaciones
Riesgo	Impacto	Mitigación
Elegir tecnologías sin considerar experiencia del equipo	Alto	Evaluar competencias y realizar una prueba de concepto.
Sobrearquitectura	Alto	Empezar con monolito modular y justificar cada componente adicional.
Acoplamiento entre módulos	Alto	Definir interfaces, propiedad de datos y reglas de dependencia.
Reglas académicas no validadas	Alto	Mantener parámetros pendientes y obtener aprobación institucional.
Errores en transacciones	Alto	Diseñar casos de uso transaccionales y pruebas de integración.
Acceso indebido a información	Muy alto	RBAC, autorización en servidor, auditoría y pruebas de seguridad.
Pérdida de historial	Alto	Versionado, auditoría y políticas de conservación.
Dependencia de una biblioteca	Medio	Evaluar mantenimiento, licencias, compatibilidad y alternativas.
Fallo de infraestructura	Alto	Respaldos, restauración probada y monitoreo.
Rendimiento insuficiente	Medio-alto	Pruebas con escenarios realistas y optimización basada en métricas.
---
17. Decisiones pendientes de validación
Antes de congelar el stack se debe resolver:
¿El desarrollo será realizado por una persona o por un equipo?
¿Qué experiencia tiene el equipo con TypeScript, PHP, Java, React y Angular?
¿La UPLA tiene un estándar tecnológico obligatorio?
¿Existe un proveedor institucional de identidad o directorio de usuarios?
¿Dónde se alojará el sistema: infraestructura propia, centro de datos institucional o nube?
¿Qué requisitos de disponibilidad, recuperación y respaldo exige TI?
¿Qué volumen aproximado de docentes, asignaturas, secciones y usuarios concurrentes se espera?
¿Se requieren integraciones con sistemas académicos existentes?
¿Qué políticas institucionales aplican al tratamiento de datos personales y a la retención de documentos?
¿Qué formatos y herramientas de exportación deben soportarse?
Estas respuestas pueden cambiar la elección de framework, autenticación, despliegue y estrategia de integración.
---
18. Plan de validación técnica
Antes de iniciar el desarrollo completo, se recomienda una prueba de concepto acotada.
Prueba de concepto 1: autenticación y permisos
Inicio y cierre de sesión.
Roles y permisos.
Protección de rutas y endpoints.
Registro de auditoría.
Pruebas de acceso autorizado y denegado.
Prueba de concepto 2: persistencia y transacciones
Conexión NestJS–PostgreSQL.
Migraciones.
Relaciones y restricciones.
Transacción de creación de propuesta y asignación.
Pruebas de rollback y concurrencia básica.
Prueba de concepto 3: flujo académico
Crear una propuesta.
Generar una versión.
Registrar asignaciones.
Enviar a revisión.
Observar y devolver.
Generar nueva versión.
Aprobar según permisos.
Prueba de concepto 4: interfaz administrativa
Formularios complejos.
Tablas con filtros y paginación.
Validaciones.
Navegación por roles.
Visualización de estados y alertas.
Criterio de salida
La selección tecnológica se confirma cuando la prueba de concepto demuestra que el equipo puede implementar los flujos críticos con seguridad, integridad de datos, mantenibilidad y rendimiento aceptable.
---
19. Conclusión y recomendación
Con la información disponible, la alternativa más equilibrada para la primera versión es:
React + TypeScript + NestJS + PostgreSQL + Prisma, organizada como un monolito modular con principios DDD y arquitectura hexagonal/Clean Architecture.
La recomendación responde a las características del dominio:
Las operaciones académicas requieren integridad y transacciones relacionales.
Las propuestas y asignaciones necesitan conservar versiones y trazabilidad.
Los roles y etapas del flujo requieren autorización en servidor.
Los módulos pueden evolucionar separadamente a nivel de código sin desplegarse como servicios independientes.
La solución puede crecer sin asumir desde el primer día el coste de microservicios.
La decisión final debe considerar la experiencia del equipo y las restricciones de TI de la UPLA. Si el equipo domina Laravel o Spring Boot, esas alternativas deben compararse mediante una prueba de concepto antes de adoptar NestJS por defecto.
Decisión arquitectónica recomendada: monolito modular inicialmente.  
Microservicios: no adoptar en la primera versión; reconsiderar solo con evidencia de necesidad.  
Base de datos: PostgreSQL.  
Stack candidato: React + TypeScript / NestJS + TypeScript / Prisma / PostgreSQL.  
Estado: propuesta preliminar pendiente de validación técnica e institucional.
---
20. Referencias técnicas oficiales
Las siguientes fuentes respaldan características de las tecnologías evaluadas. La comparación y recomendación del informe constituyen un análisis técnico aplicado al caso UPLA, no una conclusión emitida por los fabricantes.
NestJS. Documentation. Disponible en: https://docs.nestjs.com/
NestJS. Modules. Disponible en: https://docs.nestjs.com/modules
NestJS. Guards. Disponible en: https://docs.nestjs.com/guards
NestJS. Testing. Disponible en: https://docs.nestjs.com/fundamentals/testing
React. React Documentation. Disponible en: https://react.dev/
TypeScript. The TypeScript Handbook. Disponible en: https://www.typescriptlang.org/docs/
Angular. Angular Documentation. Disponible en: https://angular.dev/
Laravel. Laravel Documentation. Disponible en: https://laravel.com/docs
Spring. Spring Boot Documentation. Disponible en: https://docs.spring.io/spring-boot/
PostgreSQL. PostgreSQL Documentation. Disponible en: https://www.postgresql.org/docs/
Prisma. Prisma ORM Documentation. Disponible en: https://www.prisma.io/docs
Docker. Docker Documentation. Disponible en: https://docs.docker.com/
OpenAPI Initiative. OpenAPI Specification. Disponible en: https://spec.openapis.org/oas/latest.html
OWASP Foundation. Application Security Verification Standard (ASVS). Disponible en: https://owasp.org/www-project-application-security-verification-standard/
---
Anexo A. Glosario
Término	Definición
Monolito modular	Aplicación desplegada como unidad, organizada en módulos con límites definidos.
Microservicio	Servicio autónomo que puede desplegarse y escalarse de manera independiente.
DDD	Enfoque de diseño que organiza el software alrededor del dominio del negocio.
Arquitectura hexagonal	Estilo que separa el núcleo de negocio de mecanismos externos mediante puertos y adaptadores.
Clean Architecture	Enfoque de capas y dependencias orientado a mantener el dominio independiente de detalles externos.
ORM	Herramienta que facilita la interacción entre objetos de aplicación y tablas relacionales.
RBAC	Control de acceso basado en roles.
API REST	Interfaz HTTP organizada alrededor de recursos y operaciones.
CI/CD	Integración continua y entrega o despliegue continuo.
E2E	Pruebas de extremo a extremo que validan flujos completos.
Anexo B. Alcance de este informe
Este documento es una evaluación tecnológica preliminar. No reemplaza:
El diseño físico definitivo de base de datos.
La especificación detallada de endpoints.
El modelo de amenazas y análisis de riesgos de seguridad.
La arquitectura de despliegue aprobada por TI.
La selección final de versiones y dependencias.
La validación formal de reglas académicas por las autoridades de la UPLA.
La siguiente etapa debe cerrar las decisiones pendientes, ejecutar las pruebas de concepto y aprobar la arquitectura base antes de iniciar la implementación de todos los módulos.