Documento de contexto y definición del proyecto
Sistema web de gestión de carga lectiva docente
Facultad de Medicina Humana -- Universidad Peruana Los Andes (UPLA)
Versión: 1.0  
Estado: Documento base de análisis y definición del proyecto  
Tipo de solución: Sistema web administrativo-académico  
Alcance: Producto mínimo viable (MVP)  
Documento fuente: Especificación técnica del MVP -- Sistema web de
gestión de carga lectiva docente, elaborado a partir del proyecto de
investigación de Kely Sedano Trillo.
---
1. Propósito del documento
Este documento consolida y explica el contexto del proyecto de software
que se desarrollará para la Facultad de Medicina Humana de la
Universidad Peruana Los Andes (UPLA). Su finalidad es establecer una
comprensión compartida del problema, los objetivos, los usuarios, los
procesos académicos, las funcionalidades, las reglas de negocio, los
límites del producto y las decisiones técnicas que deberán resolverse
antes de iniciar la implementación.
El documento toma como fuente principal la especificación técnica
entregada para el proyecto. Cuando se presentan recomendaciones de
arquitectura, organización o implementación que no están establecidas
expresamente en dicha especificación, se identifican como propuestas
técnicas. Estas propuestas deberán validarse con los responsables del
proyecto y, cuando corresponda, con las autoridades institucionales.
Este documento es una base de contexto y planificación. No representa
evidencia de que el sistema ya esté implementado ni sustituye la
aprobación de las políticas académicas de la universidad.
2. Resumen ejecutivo
El proyecto consiste en desarrollar una plataforma web para gestionar
integralmente la planificación y distribución de la carga lectiva de los
docentes de la Facultad de Medicina Humana de la UPLA.
La plataforma centralizará la información de los periodos académicos,
docentes, asignaturas, ciclos, secciones, componentes de teoría y
práctica, demanda académica, disponibilidad docente y asignaciones de
horas. Además, incorporará validaciones para identificar conflictos de
horarios, incompatibilidades con la disponibilidad registrada,
incumplimientos de perfiles docentes, excesos o defectos respecto de los
rangos de carga configurados y problemas de cobertura.
El sistema también administrará el flujo de elaboración, revisión y
aprobación de propuestas de carga lectiva. Cada propuesta deberá
conservar su historial, sus versiones, las observaciones registradas y
las decisiones adoptadas por los responsables autorizados. Finalmente,
permitirá consultar indicadores, reportes de cobertura y carga docente,
así como evidencias de las operaciones realizadas.
El objetivo del MVP es completar el circuito de planificación de un
periodo académico desde el registro de la demanda de secciones hasta la
aprobación de una propuesta y la consulta de sus reportes, evitando
depender de consolidaciones manuales externas.
La solución no pretende reemplazar todos los sistemas académicos de la
universidad. Su alcance está limitado a la gestión de la carga lectiva
docente y a los procesos directamente relacionados con su planificación,
validación, revisión, aprobación y seguimiento.
3. Contexto institucional y operativo
3.1. Entorno del proyecto
El sistema está destinado a la Facultad de Medicina Humana de la
Universidad Peruana Los Andes. Su contexto operativo es la planificación
de la actividad lectiva que se asignará a los docentes durante un
periodo académico.
La planificación requiere relacionar diferentes elementos
institucionales:
Periodos académicos.
Asignaturas y ciclos.
Secciones y grupos.
Componentes teóricos y prácticos.
Docentes y sus regímenes de dedicación.
Disponibilidad horaria de los docentes.
Requisitos de perfil para determinadas asignaturas.
Horas lectivas requeridas y horas efectivamente asignadas.
Propuestas de distribución de carga.
Revisiones, observaciones y aprobaciones.
Reportes y evidencias de gestión.
Estos elementos están relacionados entre sí. Por ejemplo, una sección
pertenece a una asignatura y a un periodo académico; una sección puede
dividirse en componentes; cada componente requiere determinadas horas; y
esas horas deben asignarse a docentes que cumplan las condiciones
aplicables.
Por esta razón, la gestión de carga lectiva no debe tratarse como un
conjunto de formularios independientes. Se requiere un sistema que
mantenga la consistencia de la información y aplique reglas comunes en
todos los procesos.
3.2. Situación problemática identificada
La especificación fuente identifica una gestión apoyada en archivos
Excel, información redundante, ajustes reiterados y retrasos en la
presentación de la programación académica.
Esta forma de trabajo puede dificultar:
Mantener una única versión confiable de los datos.
Identificar qué información está completa y cuál requiere
corrección.
Conocer la demanda académica antes de realizar asignaciones.
Consultar la disponibilidad documentada de cada docente.
Detectar cruces de horarios y asignaciones incompatibles.
Calcular correctamente las horas asignadas.
Verificar la cobertura de las secciones.
Conservar el historial de las propuestas y sus modificaciones.
Conocer quién revisó o aprobó una propuesta y cuándo lo hizo.
Generar reportes sin consolidar manualmente información de distintas
fuentes.
El proyecto busca atender estas dificultades mediante la centralización
de datos, la automatización de cálculos y validaciones, y la
formalización del flujo de revisión y aprobación.
3.3. Necesidad de una fuente única de información
La plataforma deberá actuar como repositorio operativo central para los
datos que intervienen en la planificación de la carga lectiva.
Esto significa que los registros de docentes, asignaturas, secciones,
demanda, disponibilidad, asignaciones y propuestas deberán relacionarse
dentro de una misma estructura de información. Los reportes deberán
obtener sus resultados de esos registros y de las reglas vigentes,
evitando que cada reporte aplique cálculos distintos.
La centralización también permitirá conservar evidencia de las
operaciones y consultar el estado de una propuesta sin reconstruir su
historia a partir de archivos separados.
4. Objetivos del proyecto
4.1. Objetivo general
Desarrollar un sistema web que centralice y facilite la planificación,
asignación, validación, revisión, aprobación y seguimiento de la carga
lectiva docente de la Facultad de Medicina Humana de la UPLA, desde el
registro de la demanda académica hasta la generación de reportes de
cobertura y evidencias del proceso.
4.2. Objetivos específicos
A partir de los procesos y objetivos reflejados en la especificación, el
sistema deberá:
Centralizar la información de periodos, docentes, asignaturas,
ciclos, secciones y componentes académicos.
Registrar la demanda académica prevista o documentada, incluyendo
las horas requeridas y su sustento.
Registrar y consultar la disponibilidad de los docentes por periodo,
día y franja horaria.
Gestionar requisitos de perfil docente y evidencias de cumplimiento
cuando existan reglas institucionales aplicables.
Configurar rangos de horas lectivas por tipo de dedicación, con
fuente documental y vigencia.
Permitir asignar docentes a componentes de sección y calcular las
horas correspondientes.
Detectar conflictos horarios, incompatibilidades y problemas de
cobertura.
Administrar versiones de propuestas y su flujo de revisión y
aprobación.
Generar reportes de carga docente, cobertura, disponibilidad,
alertas y asignaturas sin cobertura.
Registrar eventos relevantes para mantener trazabilidad y auditoría.
Conservar datos observables y evidencias que permitan apoyar la
evaluación pretest/postest de la investigación.
5. Descripción general de la solución
5.1. Naturaleza del producto
La solución será una aplicación web de gestión administrativa-académica.
Los usuarios accederán mediante credenciales individuales y visualizarán
las funciones autorizadas según su rol.
La aplicación tendrá una interfaz para registrar y consultar
información, mientras que las validaciones, cálculos, reglas de negocio
y cambios de estado deberán ejecutarse en el servidor. La base de datos
conservará la información estructurada y el historial del proceso.
5.2. Resultado esperado
Al utilizar el sistema, el personal autorizado deberá poder completar el
siguiente proceso:
Crear o seleccionar un periodo académico.
Registrar o verificar docentes, asignaturas, secciones y
componentes.
Registrar la demanda académica y sus evidencias.
Registrar la disponibilidad docente.
Configurar o consultar las reglas institucionales aplicables.
Asignar docentes a los componentes requeridos.
Revisar los resultados de las validaciones automáticas.
Corregir incompatibilidades o registrar excepciones autorizadas.
Crear una versión de la propuesta de carga.
Presentar la propuesta a revisión.
Registrar el dictamen del responsable académico.
Generar una nueva versión cuando existan observaciones.
Aprobar o rechazar la versión revisada.
Consultar los reportes, indicadores e historial.
El resultado será una propuesta de carga lectiva cuya información,
validaciones y decisiones puedan consultarse y verificarse.
6. Alcance funcional del MVP
La especificación organiza el producto en siete módulos. Estos módulos
constituyen la estructura funcional de referencia.
6.1. Módulo M01: Acceso y roles
Este módulo administra la identidad de los usuarios y controla qué
operaciones puede realizar cada uno.
Funcionalidades
Iniciar sesión con credenciales individuales.
Cerrar sesión.
Verificar que la cuenta esté activa.
Crear, editar y desactivar usuarios.
Asignar roles.
Controlar el acceso a vistas y operaciones.
Mantener el historial de las cuentas sin eliminarlo al
desactivarlas.
Comportamiento esperado
Cuando un usuario ingrese, el sistema validará sus credenciales y el
estado de su cuenta. Si la autenticación es correcta, mostrará las
opciones correspondientes a su rol. Si las credenciales son incorrectas
o la cuenta está inactiva, rechazará el acceso.
La autorización no deberá depender únicamente de ocultar botones en la
interfaz. El servidor deberá comprobar los permisos antes de ejecutar
cada operación protegida.
6.2. Módulo M02: Catálogos académicos
Este módulo administra los datos base que se utilizarán en la
planificación.
Entidades principales
Periodos académicos.
Asignaturas.
Docentes.
Ciclos.
Secciones.
Componentes de sección.
Funcionalidades
Crear y administrar periodos con identificador, fechas y estado.
Registrar asignaturas con código, nombre, ciclo y datos de horas
requeridas.
Registrar docentes con código institucional, nombres, dedicación y
datos académicos mínimos.
Registrar secciones vinculadas a una asignatura y un periodo.
Registrar componentes separados para teoría y práctica.
Evitar códigos duplicados dentro del ámbito definido por las reglas
de unicidad.
Comportamiento esperado
Los catálogos deberán estar disponibles para los módulos de demanda,
disponibilidad y asignación. El sistema deberá validar las relaciones
entre registros y evitar que se creen secciones sin asignatura o periodo
válidos.
6.3. Módulo M03: Demanda académica
Este módulo registra las necesidades de programación académica que deben
cubrirse durante un periodo.
Información que deberá registrar
Periodo académico.
Asignatura.
Sección.
Estimación o cantidad documentada de estudiantes, cuando
corresponda.
Componentes requeridos.
Horas teóricas y prácticas.
Fecha del registro.
Fuente o documento de sustento.
Funcionalidades
Registrar demanda estimada o documentada.
Relacionar la demanda con asignaturas y secciones.
Registrar las horas requeridas.
Identificar secciones con información incompleta.
Identificar secciones con horas definidas antes de iniciar la
asignación.
Consultar la fuente de sustento de la demanda.
Comportamiento esperado
El sistema deberá permitir distinguir una demanda sustentada de una
demanda que todavía no cuenta con evidencia suficiente. La ausencia de
información no deberá interpretarse como una demanda igual a cero.
La demanda constituye la referencia contra la cual se calculará
posteriormente la cobertura de las asignaciones.
6.4. Módulo M04: Disponibilidad y perfiles docentes
Este módulo reúne la información necesaria para determinar si un docente
puede ser asignado a una actividad académica y si cumple los requisitos
documentados.
Disponibilidad docente
La disponibilidad se registrará por docente y periodo, indicando:
Día de la semana.
Hora de inicio.
Hora de fin.
Vigencia.
Fuente o soporte.
Fecha de registro.
El sistema deberá permitir consultar la disponibilidad por docente,
periodo, día y hora.
Un aspecto importante de la especificación es que la ausencia de
registros debe mostrarse como "no documentada", no como
"disponible". La plataforma no deberá asumir disponibilidad cuando no
exista evidencia registrada.
Perfiles docentes
El sistema deberá permitir registrar requisitos aplicables a una
asignatura y evidencias de cumplimiento por docente.
La evaluación del perfil solo se realizará cuando existan requisitos
institucionalmente documentados. Si no hay requisitos definidos, el
sistema no deberá inventarlos ni marcar automáticamente al docente como
no conforme.
Rangos de carga
Se podrán configurar rangos mínimos y máximos de horas lectivas según el
tipo de dedicación y el periodo de vigencia.
Cada rango deberá tener una fuente normativa o documental. Si no existe
un rango aplicable, el sistema no deberá etiquetar al docente como
conforme o no conforme por ese criterio.
6.5. Módulo M05: Asignación de carga lectiva
Este módulo constituye el núcleo operativo del sistema. Su
responsabilidad es relacionar los componentes académicos que requieren
cobertura con los docentes que serán responsables de dictarlos.
Funcionalidades
Crear asignaciones de docentes a componentes de sección.
Diferenciar asignaciones de teoría y práctica.
Registrar horas asignadas.
Registrar bloques horarios cuando corresponda.
Calcular automáticamente las horas asignadas por docente, componente
y periodo.
Consultar los totales de carga.
Validar disponibilidad.
Detectar solapamientos horarios.
Validar requisitos de perfil.
Comparar las horas asignadas con los rangos aplicables.
Registrar excepciones justificadas y autorizadas.
Calcular cobertura sin contabilizar dos veces una misma hora
requerida.
Validaciones principales
a. Validez de la asignación. No se permitirá asignar un docente si
no existen un periodo, sección y componente válidos.
b. Solapamiento horario. Si un docente tiene dos bloques que
coinciden en el tiempo, el sistema deberá advertirlo y bloquear la
confirmación, salvo que exista una excepción autorizada y documentada.
c. Disponibilidad. La asignación deberá compararse con las franjas
registradas para el docente. Una incompatibilidad deberá marcarse o
bloquearse según la política institucional validada.
d. Perfil. Cuando existan requisitos aplicables, se deberá verificar
si el docente cuenta con evidencia de cumplimiento.
e. Rango de horas. El sistema deberá advertir si la carga se
encuentra por encima o por debajo del rango aplicable. Las excepciones
deberán tener justificación y autorización.
f. Cobertura. Las horas asignadas no podrán generar una cobertura
superior a las horas efectivamente requeridas. La misma hora o bloque
requerido no podrá contabilizarse más de una vez.
Resultado esperado
El operador podrá consultar las asignaciones, sus totales y las alertas
correspondientes. El sistema deberá distinguir entre asignaciones
válidas, incompatibles, pendientes de información y excepciones
autorizadas.
La especificación establece una asignación manual o asistida con
validaciones automáticas. No exige un algoritmo de optimización que
distribuya automáticamente a los docentes.
6.6. Módulo M06: Revisión y aprobación
Este módulo formaliza el circuito de control institucional de las
propuestas de carga lectiva.
Funcionalidades
Crear propuestas por periodo.
Generar versiones.
Identificar al responsable que crea cada versión.
Registrar fecha de creación y presentación.
Enviar una propuesta a revisión.
Bloquear la edición directa de una versión enviada.
Registrar dictámenes y comentarios.
Devolver propuestas observadas.
Crear nuevas versiones conservando el historial.
Aprobar o rechazar propuestas revisadas.
Registrar responsable, fecha y motivo de la decisión.
Flujo de estados propuesto
Los estados descritos en la especificación son:
BORRADOR: la propuesta se está elaborando.
EN_REVISION: la propuesta fue presentada y está pendiente de
dictamen.
OBSERVADA: el revisor registró observaciones y la propuesta debe
corregirse.
REVISADA: la revisión fue conforme y la propuesta puede pasar a
aprobación.
APROBADA: la autoridad aprobadora aceptó la propuesta.
RECHAZADA: la autoridad aprobadora rechazó la propuesta.
El flujo propuesto es:
`BORRADOR → EN_REVISION → OBSERVADA / REVISADA → APROBADA / RECHAZADA`
Desde una propuesta observada deberá generarse una nueva versión en
estado borrador. Solo una propuesta revisada podrá aprobarse. Los
nombres y las atribuciones deberán confirmarse con el procedimiento
formal de la UPLA.
Inmutabilidad e historial
Una versión enviada no deberá sobrescribirse directamente. Si necesita
cambios, se deberá crear una nueva versión o utilizar un mecanismo de
reapertura controlada que esté autorizado.
Una propuesta aprobada deberá permanecer inmutable, salvo que exista un
procedimiento institucional formal de rectificación.
6.7. Módulo M07: Cobertura, reportes y trazabilidad
Este módulo permitirá consultar los resultados de la planificación y
conservar evidencia de las operaciones realizadas.
Reportes principales
Cobertura por sección.
Horas requeridas y horas cubiertas.
Carga total por docente.
Disponibilidad registrada.
Alertas de asignación.
Asignaturas o secciones sin cobertura.
Estado de las propuestas.
Historial de revisión y aprobación.
Exportaciones
La especificación contempla como propuesta la exportación de propuestas
e indicadores en formatos CSV y PDF. Esta funcionalidad deberá
priorizarse según las necesidades institucionales y el plazo de
implementación.
Auditoría
Se deberán registrar los eventos relevantes, incluyendo:
Usuario responsable.
Fecha y hora.
Entidad afectada.
Identificador del registro.
Tipo de operación.
Detalle de los cambios permitidos.
Los registros de auditoría no deberán poder editarse directamente desde
las operaciones normales de la aplicación.
7. Usuarios, actores y responsabilidades
La especificación identifica seis actores.
7.1. Administrador del sistema
Responsable de gestionar usuarios, roles y parámetros generales.
Funciones:
Crear, editar y desactivar cuentas.
Asignar roles.
Gestionar parámetros habilitados.
Consultar la auditoría según sus permisos.
La especificación aclara que el administrador no aprueba propuestas por
defecto. La administración técnica y la aprobación académica son
responsabilidades diferentes.
7.2. Operador de carga lectiva o administrativo
Responsable de registrar información académica y elaborar propuestas.
Funciones:
Registrar catálogos.
Registrar demanda académica.
Registrar disponibilidad documentada.
Gestionar información de perfiles y límites cuando esté autorizado.
Realizar asignaciones.
Revisar alertas.
Crear y presentar propuestas.
Consultar reportes autorizados.
7.3. Responsable académico o revisor
Responsable de revisar las propuestas presentadas.
Funciones:
Consultar la propuesta.
Verificar cobertura.
Revisar conflictos y alertas.
Consultar evidencias.
Registrar un dictamen conforme u observado.
Registrar comentarios y fecha.
Devolver propuestas cuando existan observaciones.
7.4. Autoridad aprobadora
Responsable de adoptar la decisión institucional sobre una propuesta que
ya fue revisada.
Funciones:
Consultar la versión revisada.
Consultar el dictamen previo.
Aprobar o rechazar.
Registrar el motivo de la decisión.
Dejar evidencia de la fecha y del usuario responsable.
7.5. Docente
Beneficiario y posible usuario del sistema.
La especificación contempla que el docente pueda consultar su carga y,
si la institución habilita esta función, registrar o confirmar su
disponibilidad. Esta participación es una propuesta que requiere
validación institucional.
7.6. Consulta institucional o auditor
Usuario con acceso de lectura a reportes, estados y evidencias
autorizadas.
No deberá tener permisos de edición de los datos operativos si su
función es exclusivamente de consulta o auditoría.
7.7. Principio de separación de responsabilidades
La separación entre operador, revisor y autoridad aprobadora busca
evitar que una misma persona controle sin supervisión todas las etapas
de una propuesta.
La matriz definitiva de permisos deberá validarse con el procedimiento
institucional de la UPLA. Los permisos deberán aplicarse en el backend
para cada operación, no solo en la navegación del frontend.
8. Requerimientos funcionales
La especificación fuente define 32 requerimientos funcionales. Se
agrupan a continuación por proceso.
---
Código                  Requerimiento resumido  Prioridad
---
RF-001                  Autenticar usuarios     Alta
activos y permitir  
cerrar sesión.
RF-002                  Autorizar vistas y      Alta
acciones según roles y  
permisos.
RF-003                  Crear, editar y         Alta
desactivar usuarios sin
borrar su historial.
RF-004                  Administrar periodos    Alta
académicos.
RF-005                  Gestionar el catálogo   Alta
de asignaturas.
RF-006                  Gestionar docentes y    Alta
datos académicos  
mínimos.
RF-007                  Registrar secciones por Alta
asignatura y periodo  
sin códigos duplicados.
RF-008                  Registrar componentes   Alta
separados de teoría y  
práctica.
RF-009                  Registrar demanda       Alta
estimada o documentada  
con fecha y fuente.
RF-010                  Identificar secciones   Alta
completas e incompletas
antes de asignar.
RF-011                  Registrar               Alta
disponibilidad por  
docente y periodo con  
vigencia y soporte.
RF-012                  Consultar               Alta
disponibilidad por  
docente, periodo, día y
hora.
RF-013                  Registrar requisitos de Alta
perfil y evidencias de  
cumplimiento.
RF-014                  Configurar rangos de    Alta
horas lectivas por  
dedicación y periodo.
RF-015                  Crear asignaciones de   Alta
docentes a componentes  
de sección.
RF-016                  Calcular                Alta
automáticamente las  
horas asignadas.
RF-017                  Advertir y bloquear     Alta
solapamientos horarios,
salvo excepciones  
autorizadas.
RF-018                  Validar compatibilidad  Alta
con la disponibilidad  
registrada.
RF-019                  Validar el cumplimiento Alta
del perfil cuando  
existan requisitos.
RF-020                  Alertar excesos o       Alta
defectos frente a  
rangos configurables.
RF-021                  Evitar contabilizar dos Alta
veces una misma hora  
requerida.
RF-022                  Crear versiones de      Alta
propuestas por periodo.
RF-023                  Enviar propuestas a     Alta
revisión y bloquear la  
edición directa de la  
versión enviada.
RF-024                  Registrar dictamen,     Alta
comentarios, fecha y  
responsable de  
revisión.
RF-025                  Devolver propuestas     Alta
observadas y permitir  
nuevas versiones.
RF-026                  Aprobar o rechazar      Alta
únicamente propuestas  
con revisión previa  
documentada.
RF-027                  Mostrar cobertura por   Alta
secciones y horas  
efectivamente  
cubiertas.
RF-028                  Mostrar carga por       Alta
docente,  
disponibilidad, alertas
y asignaturas sin  
cobertura.
RF-029                  Exportar propuestas e   Media
indicadores en CSV y  
PDF.
RF-030                  Registrar usuario,      Alta
fecha, operación y  
referencia en eventos  
críticos.
RF-031                  Conservar datos         Alta
observables para los  
indicadores de  
evaluación.
RF-032                  Exportar evidencias,    Alta
numeradores y  
denominadores de  
indicadores.
La prioridad indicada corresponde a la especificación entregada. La
secuencia de implementación deberá ajustarse al cronograma y a las
decisiones de alcance.
9. Requerimientos no funcionales
Los requerimientos no funcionales establecen las condiciones de calidad
y operación del producto.
9.1. Seguridad
Utilizar HTTPS en el entorno de despliegue.
Almacenar contraseñas mediante mecanismos robustos de hash y sal.
Denegar el acceso por defecto.
Verificar permisos en el servidor para cada operación protegida.
Proteger sesiones y controlar su expiración.
Limitar la exposición de información personal.
Restringir exportaciones según el rol.
La especificación propone como referencia una expiración de sesión por
inactividad configurable de 30 minutos. Este valor debe validarse antes
de fijarlo como política definitiva.
9.2. Integridad de datos
Utilizar claves foráneas.
Aplicar restricciones de unicidad.
Validar rangos y valores permitidos.
Utilizar transacciones al guardar operaciones relacionadas.
Evitar duplicidades e inconsistencias en las asignaciones.
Mantener la coherencia entre las horas requeridas, asignadas y
cubiertas.
9.3. Rendimiento
La especificación propone que al menos el 95 % de las consultas
habituales se ejecuten en un máximo de tres segundos, bajo un entorno de
prueba declarado con 60 expedientes y concurrencia definida.
Esta es una meta propuesta, no un resultado medido. Deberá verificarse
mediante pruebas de rendimiento.
9.4. Disponibilidad
Se propone un objetivo de disponibilidad del 99 % durante el periodo de
operación piloto, excluyendo mantenimientos comunicados. La medición
requerirá monitoreo y registro de las ventanas de mantenimiento.
9.5. Compatibilidad
La interfaz deberá poder utilizarse en versiones recientes de Chrome,
Edge y Firefox, tanto en escritorio como en dispositivos móviles.
9.6. Usabilidad y accesibilidad
Mostrar mensajes claros ante errores.
Identificar los campos obligatorios.
Comunicar los estados de las propuestas.
Explicar las alertas de validación.
Facilitar la navegación por teclado.
Utilizar etiquetas comprensibles y contraste adecuado.
9.7. Respaldo y recuperación
La especificación propone copias diarias de la base de datos y una
prueba de restauración antes del piloto. La frecuencia, retención y
ubicación de los respaldos deberán definirse en el plan de operación.
9.8. Mantenibilidad
Mantener una estructura modular.
Versionar las migraciones de base de datos.
Documentar la configuración.
Permitir una instalación reproducible en un entorno de pruebas.
Separar presentación, persistencia y lógica de validación.
9.9. Consistencia de cálculos
Todos los cálculos de cobertura deberán utilizar definiciones únicas y
producir resultados reproducibles. Los reportes no deberán implementar
fórmulas diferentes a las utilizadas en el proceso de asignación.
10. Reglas de negocio
Las siguientes reglas proceden de la especificación fuente y constituyen
condiciones que el sistema deberá respetar.
---
Código                              Regla
---
RN-01                               No existe asignación sin periodo,
sección, componente y docente
válidos.
RN-02                               La oferta debe diferenciar horas
teóricas y prácticas.
RN-03                               Las horas requeridas y asignadas
son no negativas; la cobertura se
limita a las horas efectivamente
requeridas.
RN-04                               No se permite duplicar el mismo
componente o bloque de sección en
una propuesta vigente.
RN-05                               Una asignación incompatible con la
disponibilidad se marca o bloquea
según configuración validada; una
excepción requiere soporte y
autorización.
RN-06                               El cumplimiento del perfil se
evalúa solo si hay requisitos
institucionalmente documentados.
RN-07                               Los rangos por tipo de dedicación
requieren fuente y vigencia; sin
rango no se etiqueta conformidad.
RN-08                               Toda propuesta debe tener una
revisión identificable y fechada
antes de aprobarse.
RN-09                               Una versión enviada no se
sobrescribe; un ajuste genera una
nueva versión o una reapertura
controlada.
RN-10                               Una propuesta aprobada queda
inmutable, salvo procedimiento
formal de rectificación.
RN-11                               Si el denominador de un indicador
es cero, se muestra N/A y no 0 %.
RN-12                               Un mismo expediente de pretest y
postest mantiene un código estable
para su comparación.
10.1. Interpretación operativa de las reglas
Las reglas deberán implementarse en servicios de dominio o componentes
de negocio del backend, de manera que se reutilicen en las operaciones,
consultas y reportes.
No deberán existir versiones contradictorias de una misma regla en
diferentes pantallas.
Por ejemplo, el cálculo de horas cubiertas deberá ser el mismo al
guardar una asignación, consultar un reporte o exportar un resultado.
10.2. Excepciones
Las excepciones no deberán convertirse en una forma de omitir las
validaciones. Cada excepción deberá registrar, como mínimo:
Tipo de incompatibilidad o regla exceptuada.
Asignación relacionada.
Motivo.
Usuario autorizador.
Fecha de autorización.
Evidencia o sustento, cuando corresponda.
Las atribuciones exactas para autorizar excepciones deben confirmarse
con la institución.
11. Modelo de información y entidades principales
La especificación incluye un diccionario lógico preliminar compatible
con PostgreSQL. Este modelo es una propuesta de diseño y deberá
validarse antes de convertirse en el esquema definitivo.
11.1. Entidades de acceso
roles
Representa los roles disponibles en la aplicación. Cada rol tendrá un
identificador, nombre único y descripción.
usuarios
Representa las cuentas que pueden acceder al sistema. Contendrá el
correo, hash de contraseña, nombre, estado, rol y fecha de creación.
La desactivación de una cuenta no deberá eliminar su historial ni las
referencias a las operaciones que realizó.
11.2. Entidades académicas
periodos
Representa los periodos académicos, con código, fecha de inicio, fecha
de fin y estado.
docentes
Almacena el código institucional, nombres, dedicación, correo y estado
del docente.
asignaturas
Contiene el código, nombre, ciclo y estado de la asignatura.
secciones
Relaciona una asignatura con un periodo y contiene el código de sección,
estudiantes previstos y sustento de demanda.
La especificación propone unicidad compuesta para el código de sección
dentro de una asignatura y periodo.
componentes
Representa las unidades de teoría o práctica que forman parte de una
sección. Incluye tipo, grupo y horas requeridas.
11.3. Entidades de disponibilidad y perfil
disponibilidades
Almacena la disponibilidad de un docente por periodo, día y franja
horaria, junto con la fuente y fecha de registro.
rangos_carga
Define los mínimos y máximos de horas por dedicación y periodo,
incluyendo la fuente normativa.
requisitos_perfil
Registra los requisitos institucionales aplicables a una asignatura.
perfiles_docente
Conserva la evidencia de cumplimiento de un requisito por parte de un
docente, indicando el resultado y la fecha de verificación.
11.4. Entidades de propuestas y asignaciones
propuestas
Representa una versión de la propuesta de carga de un periodo. Incluye
número de versión, estado, responsable, fecha de creación y referencia a
la versión anterior.
asignaciones
Relaciona una propuesta con un componente y un docente, registrando las
horas asignadas y una observación opcional.
bloques_asignacion
Registra los bloques semanales vinculados a una asignación, con día,
hora de inicio y hora de fin.
revisiones
Conserva el dictamen, comentarios, responsable y fecha de revisión de
una propuesta.
aprobaciones
Registra la decisión de la autoridad, su motivo, responsable y fecha.
excepciones
Conserva las excepciones autorizadas relacionadas con una asignación.
11.5. Entidades de control y evidencia
auditoria
Registra eventos del sistema asociados a usuarios, entidades,
referencias, acciones, detalles y fechas.
fuentes_evidencia
Representa documentos o fuentes de sustento, con tipo, código,
descripción, ubicación segura y usuario que los registró.
11.6. Relaciones principales
Las relaciones descritas en el modelo preliminar son:
Un rol puede estar asociado a varios usuarios.
Un periodo puede contener varias secciones.
Una asignatura puede tener varias secciones.
Una sección puede contener varios componentes.
Un docente puede registrar varias disponibilidades.
Un periodo puede tener varias disponibilidades.
Un periodo puede tener varias propuestas.
Una propuesta puede contener varias asignaciones.
Un componente puede tener varias asignaciones.
Un docente puede tener varias asignaciones.
Una asignación puede contener varios bloques horarios.
Una propuesta puede tener registros de revisión y aprobación.
Una asignatura puede tener varios requisitos de perfil.
Un docente puede tener varias evidencias de perfil.
Una asignación puede tener varias excepciones.
11.7. Consideraciones para validar el modelo
Antes de implementar el esquema definitivo será necesario revisar:
Si las propuestas deben conservar una fotografía completa de los
datos académicos utilizados en cada versión.
Cómo se identifican los bloques requeridos para evitar el doble
conteo.
Si un componente puede ser cubierto por varios docentes y cómo se
distribuyen sus horas.
Si los bloques de asignación son obligatorios o solo se utilizan
para determinadas actividades.
Cómo se relacionan las fuentes de evidencia con los registros que
justifican.
Qué restricciones de unicidad deben aplicarse cuando existen
múltiples docentes por componente.
Cómo se conserva la historia cuando cambian los rangos de carga o
los datos de perfil.
Estas cuestiones no deben resolverse mediante supuestos silenciosos.
12. Indicadores y evaluación del proyecto
La especificación contempla indicadores asociados a dos dimensiones:
indicadores de integración y funcionamiento del sistema (SI) e
indicadores de gestión lectiva (GL).
12.1. Indicadores SI
---
Código                  Indicador               Fórmula operativa
---
SI-1                    Conjuntos requeridos    Integrados / requeridos
incorporados            × 100
SI-2                    Recuperación            Pruebas correctas /
relacionada correcta    ejecutadas × 100
SI-3                    Reglas verificadas      Reglas correctas /
evaluadas × 100
SI-4                    Cálculos automáticos    Cálculos correctos /
correctos               evaluados × 100
SI-5                    Reportes sin            Reportes completos /
consolidación externa   evaluados × 100
SI-6                    Consultas de            Consultas correctas /
disponibilidad          ejecutadas × 100
correctas
Los indicadores SI-2, SI-3, SI-4, SI-5 y SI-6 requieren protocolos de
prueba o fichas externas. No deberán inferirse únicamente a partir de
los registros transaccionales.
12.2. Indicadores GL
---
Código                  Indicador               Fórmula operativa
---
GL-1                    Secciones con horas     Secciones completas
previamente definidas   antes de asignación /
previstas × 100
GL-2                    Asignaturas con demanda Asignaturas sustentadas
sustentada              / previstas × 100
GL-3                    Docentes dentro de      Docentes conformes /
rango aplicable         docentes evaluables ×
100
GL-4                    Asignaciones            Asignaciones
compatibles con         compatibles / evaluadas
disponibilidad          × 100
GL-5                    Asignaciones            Asignaciones con perfil
compatibles con perfil  conforme / sujetas a
perfil × 100
GL-6                    Secciones con cobertura Secciones cubiertas /
completa                requeridas × 100
GL-7                    Horas lectivas          Horas requeridas
cubiertas               asignadas sin doble
conteo / horas
requeridas × 100
GL-8                    Propuestas revisadas    Propuestas revisadas /
antes de aprobar        presentadas × 100
12.3. Tratamiento de denominadores cero
Cuando el denominador de un indicador sea cero, el sistema deberá
mostrar N/A y explicar que el indicador no es aplicable para ese
conjunto de datos.
No se deberá mostrar 0 % por defecto, porque ello podría interpretarse
erróneamente como un resultado negativo.
12.4. Evaluación pretest/postest
La especificación menciona 60 registros de programación por asignatura
en el periodo 2026-I y una muestra de 53 expedientes evaluados de forma
pareada. Estos valores describen el estudio de investigación y no
representan necesariamente la cantidad de docentes, asignaturas o
secciones que deberá contener el prototipo.
El sistema deberá facilitar la conservación de códigos estables, cortes
temporales y evidencias comparables. La plataforma no deberá inventar
resultados empíricos ni sustituir el procedimiento de validación del
instrumento de investigación.
13. Casos de uso principales
La especificación identifica catorce casos de uso.
---
Código                  Caso de uso             Actor principal
---
CU-01                   Ingresar al sistema     Todos los actores
habilitados
CU-02                   Administrar usuarios y  Administrador
permisos
CU-03                   Configurar periodo y    Operador
catálogos
CU-04                   Registrar demanda       Operador
académica
CU-05                   Registrar               Operador / Docente
disponibilidad docente
CU-06                   Consultar               Operador / Revisor
disponibilidad
CU-07                   Configurar perfiles y   Administrador /
límites                 Operador
CU-08                   Asignar horas lectivas  Operador
CU-09                   Crear y presentar       Operador
propuesta
CU-10                   Revisar propuesta       Responsable académico
CU-11                   Aprobar propuesta       Autoridad aprobadora
CU-12                   Consultar cobertura y   Operador / Revisor /
reportes                Aprobador
CU-13                   Consultar auditoría     Administrador / Auditor
CU-14                   Exportar evidencias de  Operador / Auditor
indicadores
El recorrido de mayor importancia para validar el producto es CU-03,
CU-04, CU-05, CU-08, CU-09, CU-10, CU-11 y CU-12, porque representa el
flujo completo de planificación y aprobación.
14. Criterios de aceptación
La especificación establece doce criterios de aceptación mínimos.
---
Código                  Escenario               Resultado esperado
---
CA-01                   Periodo y sección       No admite secciones
duplicadas dentro de la
misma asignatura y
periodo.
CA-02                   Horas                   Separa teoría y
práctica; el total
coincide con la suma de
asignaciones activas.
CA-03                   Disponibilidad          Una asignación fuera de
la franja aparece
incompatible o
bloqueada según la
regla aprobada.
CA-04                   Conflicto               Dos bloques solapados
de un docente generan
alerta y no se
confirman sin excepción
aprobada.
CA-05                   Rangos                  Cambiar un rango
vigente recalcula la
conformidad sin
modificar las horas
registradas.
CA-06                   Cobertura               Una sección se
considera cubierta
cuando todos sus
componentes requeridos
tienen asignación
suficiente.
CA-07                   Doble conteo            Dos registros sobre la
misma hora requerida no
generan cobertura
superior al 100 %.
CA-08                   Revisión                No se aprueba una
propuesta sin revisión
fechada.
CA-09                   Versiones               Una propuesta observada
conserva su historial y
genera una nueva
versión diferenciada.
CA-10                   Permisos                El operador no puede
aprobar y el auditor no
puede editar.
CA-11                   Indicadores             Un denominador igual a
cero se muestra como
N/A con su motivo.
CA-12                   Informes                Los reportes coinciden
con los datos de la
propuesta congelada.
Estos criterios deberán convertirse en pruebas funcionales y de
integración. Cada criterio deberá tener datos de entrada, pasos de
ejecución y resultados esperados.
15. Arquitectura técnica propuesta
La especificación fuente propone una interfaz web responsive, una API
REST, PostgreSQL y almacenamiento protegido para documentos. No
establece frameworks definitivos.
Como propuesta técnica inicial para el MVP, se recomienda:
---
Capa                    Tecnología propuesta    Responsabilidad
---
Frontend                React + TypeScript      Interfaz web y
navegación
Backend                 NestJS + TypeScript     API REST y reglas de
negocio
Persistencia            PostgreSQL              Datos relacionales
ORM                     Prisma                  Acceso a datos y
migraciones
Autenticación           Sesiones seguras o      Identificación y
tokens con estrategia   control de acceso
validada
Infraestructura         Docker                  Entornos reproducibles
CI/CD                   GitHub Actions          Automatización de
validaciones y
despliegue
Documentos              Almacenamiento privado  Evidencias y archivos
de sustento
Estas tecnologías son recomendaciones y deberán confirmarse con el
equipo responsable y las restricciones de infraestructura institucional.
15.1. Estilo arquitectónico
Se recomienda un monolito modular para el MVP.
El sistema se desplegará inicialmente como una aplicación backend
organizada en módulos de negocio, con una interfaz frontend
independiente y una base de datos relacional.
Esta alternativa evita la complejidad adicional de los microservicios y
permite mantener separadas las responsabilidades sin introducir
infraestructura innecesaria.
15.2. Responsabilidades del frontend
El frontend deberá encargarse de:
Presentar la información.
Gestionar la navegación.
Capturar datos mediante formularios.
Mostrar estados de carga, error, vacío y éxito.
Mostrar alertas devueltas por el backend.
Adaptar las opciones visibles al rol del usuario.
Consumir los contratos de la API.
El frontend no será la autoridad final de las reglas de negocio.
15.3. Responsabilidades del backend
El backend deberá encargarse de:
Autenticar usuarios.
Autorizar operaciones.
Validar datos de entrada.
Aplicar reglas de negocio.
Calcular horas y cobertura.
Detectar solapamientos.
Gestionar propuestas y versiones.
Registrar revisiones y aprobaciones.
Mantener auditoría.
Consultar y persistir información.
Generar datos para reportes y exportaciones.
15.4. Responsabilidades de la base de datos
PostgreSQL conservará los registros y sus relaciones. Se deberán
utilizar claves primarias, claves foráneas, restricciones de unicidad,
restricciones CHECK e índices adecuados.
Las operaciones que afecten varias entidades relacionadas deberán
ejecutarse mediante transacciones para evitar estados parciales o
inconsistentes.
15.5. Almacenamiento de documentos
Los archivos de sustento deberán almacenarse en una ubicación privada y
controlada. La base de datos conservará sus metadatos y referencias.
No se deberán exponer documentos sensibles mediante rutas públicas sin
autorización.
16. Organización técnica del código propuesta
La organización exacta se ajustará al repositorio que se cree, pero se
recomienda mantener separados frontend y backend.
``` text
upla-carga-lectiva/
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   ├── modules/
│   │   ├── components/
│   │   ├── layouts/
│   │   ├── services/
│   │   ├── hooks/
│   │   └── types/
│   └── package.json
│
├── backend/
│   ├── src/
│   │   ├── modules/
│   │   ├── common/
│   │   ├── config/
│   │   └── main.ts
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── migrations/
│   └── package.json
│
├── docs/
│   ├── CONTEXTO_PROYECTO.md
│   ├── ARQUITECTURA_TECNICA.md
│   ├── MODELO_DATOS.md
│   ├── API_CONTRACTS.md
│   ├── REGLAS_NEGOCIO.md
│   └── PLAN_PRUEBAS.md
│
├── infrastructure/
│   └── docker/
│
├── .env.example
├── .gitignore
└── README.md
```
Esta estructura es una propuesta de organización inicial. No implica que
todos los documentos técnicos estén ya definidos.
17. Seguridad del sistema
La seguridad deberá incorporarse desde el diseño.
17.1. Autenticación
Cada usuario tendrá credenciales individuales.
Las contraseñas no se almacenarán en texto plano.
Se utilizará un algoritmo de hash de contraseñas apropiado.
Se controlará el estado activo o inactivo de las cuentas.
Se gestionará el cierre y la expiración de sesiones.
17.2. Autorización
Se aplicará denegación por defecto.
Cada operación protegida verificará el permiso en el servidor.
Los permisos se asignarán según las responsabilidades
institucionales.
Se separarán las facultades de operación, revisión y aprobación.
Las exportaciones se limitarán según el rol.
17.3. Protección de entradas y operaciones
Se deberán aplicar controles contra vulnerabilidades pertinentes,
incluyendo:
Inyección SQL.
Cross-Site Scripting (XSS).
Cross-Site Request Forgery (CSRF), según el mecanismo de sesión.
Acceso no autorizado a recursos.
Manipulación de identificadores.
Carga de archivos maliciosos.
Exposición de información sensible.
Se recomienda utilizar OWASP como referencia de desarrollo seguro.
17.4. Gestión de secretos
Las credenciales de base de datos, claves de firma y otros secretos
deberán configurarse mediante variables de entorno o un mecanismo seguro
equivalente. No deberán incluirse en el repositorio.
17.5. Auditoría y privacidad
Se deberá minimizar la información personal almacenada y exponer
únicamente los datos necesarios para cada función. El uso de datos
institucionales reales requerirá autorización.
18. Estrategia de pruebas y aseguramiento de calidad
El sistema deberá validarse por capas.
18.1. Pruebas unitarias
Se aplicarán a componentes de lógica de negocio, especialmente:
Cálculo de horas.
Cálculo de cobertura.
Detección de solapamientos.
Validación de disponibilidad.
Validación de rangos.
Validación de perfiles.
Transiciones de estados.
Control de versiones.
18.2. Pruebas de integración
Verificarán la interacción entre:
API y base de datos.
Autenticación y autorización.
Asignaciones y componentes.
Propuestas y versiones.
Revisiones y aprobaciones.
Auditoría y operaciones críticas.
18.3. Pruebas funcionales
Validarán los flujos completos de los casos de uso, desde el inicio de
sesión hasta la consulta de reportes.
18.4. Pruebas de seguridad
Verificarán:
Acceso cruzado entre roles.
Intentos de ejecutar operaciones no autorizadas.
Protección de sesiones.
Validación de entradas.
Protección de documentos.
Exposición de datos.
Registro de operaciones críticas.
18.5. Pruebas de rendimiento
Se prepararán escenarios de consulta y operaciones habituales con un
volumen de datos y concurrencia declarados. La meta propuesta de
consultas de hasta tres segundos para al menos el 95 % de los casos
deberá medirse, no asumirse.
18.6. Pruebas de aceptación
Los doce criterios de aceptación de la especificación deberán
convertirse en casos de prueba verificables.
No se declarará una prueba como exitosa si no se ha ejecutado y
registrado su resultado.
19. Plan de implementación
La especificación original propone cinco sprints. Para atender la
restricción de una entrega urgente, se plantea una reorganización
preliminar en cuatro iteraciones semanales.
Esta reorganización es una propuesta de planificación y no modifica por
sí sola las prioridades institucionales.
Iteración 1: Fundamentos y catálogos
Objetivo: disponer de una base ejecutable y de los registros
académicos esenciales.
Actividades:
Crear repositorio y estructura del proyecto.
Configurar frontend y backend.
Configurar PostgreSQL y Prisma.
Preparar migraciones.
Implementar autenticación.
Implementar roles y permisos iniciales.
Implementar usuarios.
Implementar periodos.
Implementar docentes.
Implementar asignaturas.
Implementar secciones y componentes.
Resultado esperado: usuarios autorizados pueden ingresar y registrar
los datos académicos básicos.
Iteración 2: Demanda y disponibilidad
Objetivo: registrar la información necesaria para iniciar las
asignaciones.
Actividades:
Implementar demanda académica.
Registrar horas requeridas.
Registrar evidencias de demanda.
Implementar disponibilidad docente.
Implementar consulta de disponibilidad.
Implementar requisitos de perfil.
Implementar rangos de carga.
Validar las fuentes y vigencias de los parámetros.
Resultado esperado: el sistema dispone de demanda, disponibilidad y
parámetros documentados para la asignación.
Iteración 3: Asignación y validación
Objetivo: implementar el núcleo de la lógica académica.
Actividades:
Implementar asignaciones.
Implementar bloques horarios.
Calcular horas por docente.
Detectar solapamientos.
Validar disponibilidad.
Validar perfiles.
Validar rangos de carga.
Gestionar excepciones.
Calcular cobertura sin doble conteo.
Resultado esperado: el operador puede distribuir la carga y obtener
validaciones consistentes.
Iteración 4: Propuestas, aprobación y entrega
Objetivo: completar el circuito de gestión y preparar el MVP para
validación institucional.
Actividades:
Crear propuestas.
Implementar versionamiento.
Implementar envío a revisión.
Registrar dictámenes.
Gestionar observaciones.
Implementar aprobación y rechazo.
Implementar auditoría.
Implementar reportes principales.
Preparar exportaciones prioritarias.
Ejecutar pruebas de aceptación.
Preparar documentación y despliegue.
Resultado esperado: el sistema permite completar el flujo desde la
demanda académica hasta la propuesta aprobada y la consulta de
cobertura.
19.1. Condiciones para cumplir el plazo
El cronograma de cuatro semanas solo será viable si:
El equipo de desarrollo tiene disponibilidad suficiente.
Las decisiones institucionales se responden oportunamente.
Se dispone de datos de prueba.
Los responsables validan las reglas sin demoras importantes.
No se agregan módulos fuera del alcance.
Se limita la personalización visual que no sea esencial.
Se prioriza la funcionalidad integrada sobre las pantallas aisladas.
Si estas condiciones no se cumplen, deberá revisarse el cronograma o
reducirse el alcance acordado.
20. Exclusiones del MVP
La especificación excluye expresamente las siguientes funcionalidades:
Matrícula de estudiantes.
Pagos.
Control de asistencia.
Registro de notas.
Aula virtual.
Asignación automática óptima mediante algoritmos de investigación de
operaciones.
Gestión integral de aulas.
Integración con ERP universitario.
Firma digital certificada.
Estas funcionalidades no deberán incorporarse al alcance sin una
solicitud y aprobación formal de cambio.
21. Decisiones pendientes de validación institucional
La especificación identifica aspectos que deben aprobarse antes de
consolidar las reglas de negocio.
21.1. Reglamento y límites de horas
Se requiere el reglamento vigente que establezca límites de horas por
dedicación y las condiciones para autorizar excepciones.
21.2. Responsables de registro, revisión y aprobación
Se debe confirmar quién registra, quién revisa, quién aprueba y qué
documento o constancia representa formalmente la aprobación.
21.3. Formato oficial de carga lectiva
Se debe obtener el formato institucional de reportes, la definición del
ciclo académico, las semanas consideradas y la unidad de hora lectiva.
21.4. Unidad de asignación
Se debe confirmar si la asignación se realiza por grupo, componente,
bloque semanal o sesión, y qué condición determina que una sección está
completamente cubierta.
21.5. Origen y acceso a los datos
Se deben identificar las fuentes de datos institucionales, sus formatos,
responsables y permisos de acceso. También deben establecerse las
políticas de conservación y retención.
21.6. Perfil docente y disponibilidad
Se debe confirmar qué requisitos del perfil docente son obligatorios y
cuáles funcionan únicamente como alertas. También se debe decidir si los
docentes podrán registrar directamente su disponibilidad.
22. Riesgos del proyecto y medidas de control
---
Riesgo                  Consecuencia            Medida de control
---
Reglas institucionales  Cálculos o asignaciones Obtener aprobación
sin validar             incorrectas             documental antes de
fijar parámetros.
Datos incompletos       Reportes poco           Identificar campos
confiables              pendientes y fuentes de
sustento.
Modelo de datos         Retrabajo y pérdida de  Validar relaciones y
insuficiente            consistencia            escenarios antes de
migrar a producción.
Doble conteo de horas   Cobertura superior a la Diseñar una regla de
real                    cobertura y probar
casos límite.
Versiones sobrescritas  Pérdida de historial    Aplicar versionamiento
e inmutabilidad.
Permisos mal            Operaciones no          Probar cada rol y
configurados            autorizadas             operación en el
backend.
Plazo reducido          Entrega incompleta      Priorizar el circuito
principal y controlar
cambios de alcance.
Falta de pruebas        Errores en producción   Automatizar pruebas
críticas desde las
primeras iteraciones.
Uso no autorizado de    Riesgo de privacidad    Utilizar datos
datos                                           ficticios o autorizados
y limitar accesos.
Falta de respaldos      Pérdida de información  Definir y probar
procedimientos de copia
y restauración.
23. Definición de terminado
Una funcionalidad no se considerará terminada únicamente porque su
pantalla esté implementada.
Para considerarla completa deberá:
Cumplir el requerimiento funcional correspondiente.
Tener validaciones en el backend.
Aplicar los permisos correspondientes.
Persistir los datos correctamente.
Gestionar errores y estados relevantes.
Tener pruebas apropiadas ejecutadas.
No romper funcionalidades existentes.
Contar con documentación técnica cuando corresponda.
Haber sido revisada e integrada con los módulos relacionados.
El MVP se considerará listo para evaluación cuando el circuito principal
pueda ejecutarse de forma integrada, los criterios de aceptación
aplicables hayan sido probados y el despliegue de prueba esté
documentado.
24. Documentación técnica complementaria que deberá elaborarse
Este documento establece el contexto general. Para ejecutar el
desarrollo con control, se deberán producir documentos complementarios:
---
Documento                           Contenido
---
Arquitectura técnica                Componentes, capas, módulos y
decisiones arquitectónicas.
Modelo de datos                     DER, tablas, atributos, relaciones
y restricciones.
Diccionario de datos                Definición de campos, tipos y
reglas.
Contratos API                       Endpoints, métodos, DTO, respuestas
y errores.
Matriz de permisos                  Roles, recursos y operaciones
permitidas.
Reglas de negocio                   Fórmulas, validaciones, excepciones
y transiciones.
Diseño UX/UI                        Navegación, pantallas, componentes
y estados.
Plan de pruebas                     Casos unitarios, integración,
funcionales y aceptación.
Plan de despliegue                  Entornos, variables,
infraestructura y recuperación.
Manual de usuario                   Procedimientos por rol.
25. Conclusión del contexto del proyecto
El Sistema Web de Gestión de Carga Lectiva Docente de la Facultad de
Medicina Humana de la UPLA tiene como propósito centralizar y controlar
el proceso de planificación académica relacionado con la distribución de
horas lectivas.
Su valor principal no reside solamente en almacenar docentes,
asignaturas y horarios, sino en integrar la demanda académica, la
disponibilidad, los perfiles, las asignaciones, las validaciones, la
cobertura y el flujo formal de revisión y aprobación.
El núcleo técnico del proyecto estará constituido por la gestión
consistente de las asignaciones y sus reglas de validación, junto con el
versionamiento de propuestas y la trazabilidad de las decisiones.
La solución deberá desarrollarse como un MVP enfocado en completar el
circuito operativo principal, evitando funcionalidades ajenas al alcance
y manteniendo las reglas institucionales configurables y respaldadas por
fuentes documentales.
La arquitectura, el modelo de datos y el cronograma aquí propuestos
constituyen una base inicial de ingeniería. Antes de implementarlos
deberán validarse las decisiones institucionales pendientes,
especialmente las relacionadas con la unidad de hora lectiva, los topes
por dedicación, los bloques horarios, la cobertura y las atribuciones de
revisión y aprobación.
---
Anexo A. Glosario del proyecto
---
Término                             Definición en el contexto del
sistema
---
Carga lectiva                       Conjunto de horas y actividades de
enseñanza asignadas a un docente
durante un periodo.
Periodo académico                   Intervalo institucional en el que
se organiza la programación
académica.
Asignatura                          Unidad curricular que forma parte
de la oferta académica.
Sección                             Grupo o división de una asignatura
dentro de un periodo.
Componente                          Parte de una sección que puede
corresponder a teoría o práctica.
Demanda académica                   Necesidad de programación que
establece las secciones y horas que
deben cubrirse.
Disponibilidad                      Franjas horarias documentadas en
las que un docente puede
desarrollar actividades.
Perfil docente                      Conjunto de requisitos
institucionales aplicables a la
asignación de un docente.
Asignación                          Relación entre un docente y un
componente académico dentro de una
propuesta.
Bloque de asignación                Intervalo semanal asociado a una
asignación.
Cobertura                           Grado en que las horas o
componentes requeridos cuentan con
asignación suficiente.
Propuesta                           Versión organizada de la
distribución de carga lectiva de un
periodo.
Revisión                            Evaluación formal de una propuesta
por un responsable académico.
Aprobación                          Decisión formal de la autoridad
competente sobre una propuesta
revisada.
Excepción                           Autorización documentada para
apartarse de una regla aplicable.
Trazabilidad                        Capacidad de conocer quién realizó
una operación, cuándo y sobre qué
registro.
Auditoría                           Registro consultable de eventos y
operaciones relevantes.
MVP                                 Producto mínimo viable que
implementa el conjunto prioritario
de funcionalidades necesarias para
validar el proceso principal.
Pretest                             Medición realizada antes de la
implementación o intervención
evaluada.
Postest                             Medición realizada después de la
implementación o intervención
evaluada.
Anexo B. Referencia y clasificación de la información
Este documento combina tres tipos de contenido:
Contenido derivado de la especificación fuente: problema
identificado, objetivo, módulos, actores, requerimientos, reglas,
entidades, indicadores, criterios de aceptación, exclusiones y
decisiones institucionales pendientes.
Interpretación explicativa: organización narrativa de los
procesos y descripción de cómo se relacionan los módulos.
Propuestas técnicas: stack recomendado, monolito modular,
organización de carpetas, plan acelerado de cuatro iteraciones,
controles técnicos y documentos complementarios.
Las propuestas técnicas no deben interpretarse como decisiones ya
aprobadas por la UPLA. Deben validarse antes de convertirse en
compromisos de implementación.
Documento fuente de referencia: Requerimientos_Kely_Sedano.docx,
16 páginas.  
Nombre sugerido para este archivo: `CONTEXTO_PROYECTO_UPLA.md`.