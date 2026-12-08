INFORME DE PLANIFICACIÓN Y DISEÑO DE PRUEBAS DE SOFTWARE
Sistema Web de Gestión de Carga Lectiva Docente – Facultad de Medicina Humana, UPLA
Campo	Detalle
Sistema	Sistema Web de Gestión de Carga Lectiva Docente
Institución	Universidad Peruana Los Andes – Facultad de Medicina Humana
Documento	Informe de pruebas de software
Versión	1.0
Estado	Plan maestro propuesto para validación
Fecha	Noviembre de 2026
Arquitectura de referencia	Monolito modular + DDD + arquitectura hexagonal
Stack candidato	React + TypeScript, NestJS + TypeScript, PostgreSQL y Prisma
---
Control de cambios
Versión	Descripción
1.0	Primera versión del plan maestro de pruebas, estrategia, casos, trazabilidad y criterios de aceptación.
1. Resumen ejecutivo
Este documento establece la estrategia integral de pruebas para el Sistema Web de Gestión de Carga Lectiva Docente de la Facultad de Medicina Humana de la Universidad Peruana Los Andes (UPLA).
El objetivo de las pruebas es verificar que el sistema implemente correctamente los requerimientos funcionales y no funcionales, preserve la integridad de la información académica, aplique las reglas de asignación docente, respete los permisos de cada actor y mantenga la trazabilidad de las propuestas, versiones, revisiones y aprobaciones.
La estrategia se alinea con la arquitectura propuesta de monolito modular, DDD y arquitectura hexagonal. Se probarán las reglas del dominio de forma aislada, los casos de uso, los adaptadores de persistencia, los contratos de API, la interfaz web y los flujos completos.
La estrategia contempla:
Pruebas unitarias de dominio y aplicación.
Pruebas de integración con PostgreSQL y adaptadores.
Pruebas de API y autorización.
Pruebas de interfaz y extremo a extremo.
Pruebas de regresión.
Pruebas de rendimiento y concurrencia.
Pruebas de seguridad.
Pruebas de compatibilidad y accesibilidad.
Pruebas de aceptación con usuarios institucionales.
Pruebas de respaldo y recuperación.
Principio rector: las reglas críticas de carga lectiva, versionado, revisión y aprobación deben contar con pruebas automatizadas y evidencia verificable. La cobertura de código, por sí sola, no demuestra que el sistema sea correcto.
Los valores cuantitativos propuestos en este documento —por ejemplo, tiempos de respuesta o porcentajes de cobertura— son objetivos iniciales de ingeniería y no requisitos institucionales aprobados. Deben confirmarse mediante análisis de carga, acuerdos con TI y validación de los responsables del proceso.
---
2. Propósito
Definir cómo se planificarán, diseñarán, ejecutarán, registrarán y aprobarán las pruebas del sistema durante su desarrollo y antes de su puesta en producción.
2.1 Objetivo general
Establecer un proceso verificable de aseguramiento de calidad que permita demostrar que el sistema satisface los requerimientos, aplica correctamente las reglas académicas y protege la información institucional.
2.2 Objetivos específicos
Definir los niveles y tipos de prueba aplicables.
Establecer criterios de entrada, salida y aceptación.
Diseñar casos de prueba para los módulos funcionales.
Verificar la integridad de datos y las transacciones.
Validar permisos por rol y protección de operaciones.
Verificar el ciclo de vida de propuestas y versiones.
Evaluar rendimiento, concurrencia, seguridad y recuperación.
Establecer trazabilidad entre requerimientos, casos de prueba y defectos.
Definir ambientes, datos y herramientas.
Establecer evidencias necesarias para aprobar cada entrega.
---
3. Contexto funcional y arquitectónico
3.1 Capacidades del sistema
El sistema debe soportar:
Autenticación y autorización.
Administración de usuarios, roles y permisos.
Gestión de periodos académicos.
Gestión de ciclos, asignaturas, docentes y secciones.
Componentes de sección.
Registro de demanda académica.
Disponibilidad y perfiles docentes.
Reglas y parámetros de carga lectiva.
Propuestas y asignaciones docentes.
Validación de disponibilidad, perfiles, límites y solapamientos.
Versionado de propuestas.
Revisión, observación y devolución.
Aprobación y rechazo.
Reportes e indicadores.
Auditoría y trazabilidad.
3.2 Actores considerados
Código	Actor	Perspectiva de prueba
ACT-01	Administrador del sistema	Usuarios, roles, permisos y parámetros autorizados.
ACT-02	Operador de carga lectiva	Catálogos, demanda, disponibilidad documentada y propuestas.
ACT-03	Responsable académico / revisor	Revisión, validación, observaciones y dictámenes.
ACT-04	Autoridad aprobadora	Aprobación o rechazo de versiones revisadas.
ACT-05	Docente	Consulta de carga y disponibilidad si la función se habilita.
ACT-06	Consulta institucional / auditor	Consulta de reportes, estados y evidencias autorizadas.
La separación entre revisor y autoridad aprobadora es una propuesta de control que debe validarse con el procedimiento institucional. Los casos relacionados con el actor docente se ejecutarán si se habilita su acceso en el alcance aprobado.
3.3 Arquitectura de referencia para pruebas
Elemento	Tecnología candidata	Enfoque de prueba
Frontend	React + TypeScript	Componentes, formularios, navegación, permisos visuales y E2E.
Backend	NestJS + TypeScript	Dominio, casos de uso, controladores, guards y servicios.
Base de datos	PostgreSQL	Integridad, restricciones, transacciones y concurrencia.
ORM	Prisma	Repositorios, mapeos y migraciones.
API	REST + OpenAPI	Contratos, validación y códigos HTTP.
Contenedores	Docker	Reproducibilidad y despliegue.
Proxy	Nginx, si se adopta	TLS, enrutamiento y configuración.
Las herramientas y versiones definitivas deben fijarse al aprobar el stack tecnológico.
---
4. Alcance de las pruebas
4.1 Incluido
Funcionalidad de todos los módulos aprobados.
Reglas de negocio.
Validación de datos.
Integridad referencial.
Autorización por rol y permiso.
Estados y transiciones de propuestas.
Versionado y trazabilidad.
Reportes y exportaciones incluidos en el alcance.
Seguridad de aplicación.
Rendimiento de operaciones relevantes.
Compatibilidad de navegadores.
Recuperación de respaldos.
Despliegue y configuración por ambiente.
4.2 Excluido, salvo ampliación formal
Matrícula de estudiantes.
Pagos.
Asistencia.
Notas.
Aula virtual.
Gestión integral de aulas.
ERP.
Firma digital certificada.
Optimización automática de horarios o asignaciones.
Integraciones no especificadas con sistemas externos.
No se deben crear casos de prueba de funciones fuera del alcance aprobado como si fueran requisitos comprometidos.
4.3 Supuestos
Existe un documento de requerimientos funcionales RF-001 a RF-032.
Existe un documento de requerimientos no funcionales RNF-001 a RNF-015.
Existe un modelo conceptual y lógico de base de datos.
La arquitectura objetivo es un monolito modular.
Las reglas institucionales que no estén confirmadas se tratarán como pendientes y no se inventarán valores normativos.
---
5. Referencias y artefactos de entrada
Los siguientes artefactos deben mantenerse sincronizados:
Artefacto	Uso en pruebas
Requerimientos funcionales RF-001 a RF-032	Fuente principal de trazabilidad funcional.
Requerimientos no funcionales RNF-001 a RNF-015	Fuente de criterios de calidad y restricciones.
Reglas de negocio UPLA	Fuente de validaciones académicas y de proceso.
Historias de usuario por actor	Fuente de escenarios y criterios de aceptación.
Diseño lógico de base de datos	Fuente de relaciones, restricciones e integridad.
Informe de arquitectura	Fuente de módulos, capas, dependencias y despliegue.
Matriz de roles y permisos aprobada	Fuente de autorización esperada.
Procedimiento institucional de carga lectiva	Fuente de reglas oficiales, estados y aprobaciones.
Si existe contradicción entre un documento técnico y una regla formal de la institución, la discrepancia debe registrarse y resolverse con el responsable institucional antes de convertirla en un criterio de aceptación.
---
6. Estrategia general de pruebas
6.1 Enfoque por riesgo
Se priorizarán las funciones cuyo fallo pueda producir:
Asignaciones docentes incorrectas.
Cálculos de carga lectiva incorrectos.
Solapamientos no detectados.
Incumplimiento de perfiles o disponibilidad.
Aprobación de una versión incorrecta.
Pérdida o alteración de historial.
Acceso no autorizado.
Pérdida de información institucional.
6.2 Pirámide de pruebas
```mermaid
flowchart TB
    E2E["Pruebas E2E y aceptación<br/>Menor cantidad - mayor alcance"]
    API["Pruebas API y de integración"]
    UNIT["Pruebas unitarias<br/>Mayor cantidad - ejecución rápida"]
    E2E --> API
    API --> UNIT
```
La pirámide es una orientación, no una cuota fija. Se deben automatizar las reglas de dominio con pruebas unitarias y reservar E2E para flujos de alto valor.
6.3 Niveles
Nivel	Qué verifica	Responsable principal
Unitario	Regla o componente aislado	Desarrollo
Integración	Interacción entre componentes y persistencia	Desarrollo / QA
API	Contratos, autorización y respuestas	QA / Desarrollo
Sistema	Comportamiento integrado	QA
E2E	Flujo completo desde interfaz	QA
Aceptación	Adecuación al proceso institucional	Usuarios responsables
Operación	Despliegue, respaldo y recuperación	TI / Operaciones
6.4 Pruebas manuales y automatizadas
Automatizar prioritariamente:
Cálculos de horas.
Solapamientos.
Compatibilidad de perfil.
Límites.
Estados de propuesta.
Permisos.
Integridad de versiones.
Restricciones de datos.
Flujos críticos de aprobación.
Mantener pruebas manuales exploratorias para:
Usabilidad.
Claridad de mensajes.
Comprensión de formularios.
Calidad visual.
Validación de procesos con usuarios.
Casos excepcionales que requieran juicio institucional.
---
7. Tipos de pruebas
7.1 Pruebas funcionales
Verifican que cada requisito se implemente según el comportamiento esperado.
7.2 Pruebas unitarias
Verifican funciones, entidades, objetos de valor, políticas y servicios sin depender de infraestructura real.
7.3 Pruebas de integración
Verifican interacción entre casos de uso, repositorios, ORM, PostgreSQL y otros adaptadores.
7.4 Pruebas de API
Verifican endpoints, DTO, códigos HTTP, autenticación, autorización, validación y formato de respuesta.
7.5 Pruebas de interfaz
Verifican formularios, navegación, estados, mensajes, tablas, filtros y comportamiento por rol.
7.6 Pruebas E2E
Verifican flujos completos, desde el inicio de sesión hasta la operación y visualización del resultado.
7.7 Pruebas de regresión
Verifican que cambios nuevos no rompan funcionalidades aprobadas.
7.8 Pruebas de seguridad
Verifican autenticación, autorización, sesiones, entradas, exposición de datos, configuración y dependencias.
7.9 Pruebas de rendimiento
Verifican latencia, capacidad, concurrencia, estabilidad y consumo de recursos.
7.10 Pruebas de compatibilidad
Verifican el funcionamiento en navegadores y resoluciones acordados.
7.11 Pruebas de accesibilidad
Verifican navegación por teclado, etiquetas, contraste, foco, mensajes y semántica.
7.12 Pruebas de respaldo y recuperación
Verifican que se pueda restaurar la información y recuperar el servicio conforme a objetivos aprobados.
---
8. Organización y responsabilidades
Rol	Responsabilidad
Responsable del producto / representante institucional	Priorizar requerimientos y aceptar comportamiento funcional.
Responsable académico	Validar reglas y resultados académicos.
Operador de carga lectiva	Validar tareas operativas y usabilidad.
Líder técnico	Definir estrategia técnica y revisar arquitectura.
Desarrollador	Implementar y mantener pruebas unitarias e integración.
QA / responsable de pruebas	Diseñar, ejecutar y reportar pruebas.
Administrador de infraestructura	Mantener ambientes, despliegues, respaldos y monitoreo.
Autoridad aprobadora	Validar el flujo de aprobación conforme a sus atribuciones.
En equipos pequeños, una persona puede desempeñar más de una función, pero la aceptación institucional de reglas y resultados debe permanecer en manos de los responsables autorizados.
---
9. Ambientes de prueba
9.1 Ambientes requeridos
Ambiente	Propósito	Datos
Local	Desarrollo y pruebas rápidas	Sintéticos
CI	Ejecución automatizada por commit o pull request	Semillas controladas
QA	Integración y pruebas funcionales	Sintéticos o anonimizados
Preproducción	Validación de despliegue y aceptación	Datos de prueba representativos
Producción	Operación real	Datos institucionales autorizados
9.2 Reglas de ambientes
No utilizar datos personales reales en ambientes no productivos sin autorización.
Mantener secretos distintos por ambiente.
No copiar contraseñas ni tokens de producción.
Aplicar migraciones controladas.
Mantener versiones reproducibles de frontend, backend y base de datos.
Registrar la versión desplegada en cada ejecución de pruebas.
Limpiar o restablecer datos de prueba de forma controlada.
Evitar que los tests de un módulo dependan del orden de ejecución de otros.
9.3 Datos semilla
Se recomienda preparar conjuntos de datos reproducibles:
Usuarios de cada rol.
Periodos académicos de prueba.
Asignaturas.
Docentes con perfiles distintos.
Secciones y componentes.
Demandas.
Disponibilidades.
Reglas de carga ficticias aprobadas para el escenario de prueba.
Propuestas en distintos estados.
Versiones con historial.
Casos de solapamiento y conflicto.
Los datos deben ser ficticios y no representar límites oficiales de la UPLA salvo que estos hayan sido formalmente confirmados.
---
10. Convenciones de identificación de pruebas
Formato sugerido:
```text
[CAPA]-[MODULO]-[NUMERO]
```
Ejemplos:
`UT-ASIG-001`: prueba unitaria de asignaciones.
`IT-DB-001`: prueba de integración con base de datos.
`API-SEG-001`: prueba de API de seguridad.
`E2E-REV-001`: prueba E2E de revisión.
`SEC-AUTH-001`: prueba de seguridad de autenticación.
`PERF-REP-001`: prueba de rendimiento de reportes.
`UAT-FLOW-001`: prueba de aceptación de flujo.
10.1 Prioridad
Prioridad	Significado
P0 – Crítica	Puede causar asignaciones incorrectas, aprobación indebida, pérdida de datos o acceso no autorizado.
P1 – Alta	Afecta un flujo central o genera resultados relevantes incorrectos.
P2 – Media	Afecta una función secundaria o genera una alternativa de trabajo.
P3 – Baja	Afecta presentación o conveniencia sin comprometer datos ni proceso central.
10.2 Severidad de defectos
Severidad	Definición
Bloqueante	Impide operar o compromete datos, seguridad o integridad de forma grave.
Crítica	Produce resultados incorrectos en procesos esenciales o permite acciones no autorizadas.
Alta	Impide una función importante sin alternativa aceptable.
Media	Existe afectación parcial o alternativa temporal.
Baja	Defecto visual o de conveniencia con impacto limitado.
La prioridad de una prueba y la severidad de un defecto son conceptos distintos.
---
11. Diseño de casos de prueba
Cada caso de prueba debe registrar:
Campo	Descripción
ID	Identificador único.
Requerimiento	RF/RNF relacionado.
Módulo	Módulo bajo prueba.
Título	Nombre breve.
Prioridad	P0, P1, P2 o P3.
Tipo	Unitario, integración, API, E2E, seguridad, etc.
Precondiciones	Estado previo requerido.
Datos	Datos de entrada.
Pasos	Acciones ejecutadas.
Resultado esperado	Comportamiento verificable.
Resultado real	Resultado observado.
Estado	Pendiente, aprobado, fallido, bloqueado o no aplicable.
Evidencia	Captura, log, reporte, respuesta o consulta.
Ejecutor	Persona o pipeline.
Versión	Build o commit evaluado.
11.1 Estados de ejecución
Pendiente.
En ejecución.
Aprobado.
Fallido.
Bloqueado.
No aplicable.
Un caso bloqueado no debe contabilizarse como aprobado.
---
12. Matriz de pruebas funcionales por módulo
12.1 MOD-01 – Seguridad y acceso
Objetivo: comprobar autenticación, administración de usuarios y autorización por roles y permisos.
ID	Caso	Prioridad	Resultado esperado
TC-SEG-001	Inicio de sesión con credenciales válidas	P0	Se autentica y se crea una sesión válida.
TC-SEG-002	Inicio de sesión con contraseña incorrecta	P0	Se rechaza sin revelar información sensible.
TC-SEG-003	Inicio de sesión con usuario inactivo	P0	Se deniega el acceso.
TC-SEG-004	Cierre de sesión	P1	La sesión queda invalidada.
TC-SEG-005	Acceso a endpoint sin autenticación	P0	Se rechaza la solicitud.
TC-SEG-006	Usuario sin permiso intenta crear registro	P0	Se deniega la operación en backend.
TC-SEG-007	Administrador asigna rol permitido	P1	La asignación se guarda y audita.
TC-SEG-008	Asignación de rol inexistente	P1	Se rechaza por validación e integridad.
TC-SEG-009	Desactivar usuario	P1	El usuario no puede iniciar nuevas sesiones.
TC-SEG-010	Revocar o invalidar sesión	P0	La sesión revocada deja de autorizar operaciones.

TC-SEG-011	Consultar recurso de otro ámbito sin permiso	P0	Se deniega o limita la información.
TC-SEG-012	Enumerar usuarios sin permiso	P1	Se deniega la consulta.
Pruebas adicionales:
Contraseña vacía o con longitud no permitida.
Intentos repetidos de autenticación.
Sesión expirada.
Acceso directo a URL protegida.
Manipulación de identificadores en solicitudes.
Usuario con varios roles.
Cambio de permisos durante una sesión.
Acceso a funciones mediante llamada directa a API aunque el botón no aparezca en frontend.
La política exacta de bloqueo, complejidad de contraseña, expiración y recuperación debe definirse con TI.
12.2 MOD-02 – Catálogos académicos
ID	Caso	Prioridad	Resultado esperado
TC-CAT-001	Registrar periodo académico válido	P1	Se crea con fechas y estado válidos.
TC-CAT-002	Registrar periodo con fecha final anterior a inicial	P1	Se rechaza.
TC-CAT-003	Registrar periodo duplicado según clave definida	P1	Se rechaza por unicidad.
TC-CAT-004	Registrar asignatura válida	P1	Se guarda con código único.
TC-CAT-005	Registrar docente con identificador duplicado	P1	Se rechaza.
TC-CAT-006	Registrar sección vinculada a asignatura y periodo	P1	Se crea con referencias válidas.
TC-CAT-007	Registrar sección con asignatura inexistente	P0	Se rechaza por integridad.
TC-CAT-008	Registrar componente de sección	P1	Se guarda asociado a sección válida.
TC-CAT-009	Eliminar catálogo utilizado históricamente	P1	Se impide eliminación física o se aplica política autorizada.
TC-CAT-010	Consultar catálogo por filtros	P2	Devuelve resultados correctos y paginados.
12.3 MOD-03 – Demanda académica
ID	Caso	Prioridad	Resultado esperado
TC-DEM-001	Registrar demanda válida	P0	Se registra para periodo y sección correctos.
TC-DEM-002	Registrar demanda sin periodo	P1	Se rechaza.
TC-DEM-003	Registrar demanda para sección inexistente	P0	Se rechaza.
TC-DEM-004	Registrar componente requerido	P1	Se vincula correctamente a la demanda.
TC-DEM-005	Registrar valores fuera de rango permitido	P1	Se rechazan según regla aprobada.
TC-DEM-006	Registrar evidencia de demanda	P2	Se almacena referencia y metadatos.
TC-DEM-007	Modificar demanda en estado no editable	P1	Se rechaza o requiere flujo autorizado.
TC-DEM-008	Consultar demanda por periodo	P1	Se muestran registros del periodo solicitado.
TC-DEM-009	Detectar sección sin demanda completa	P1	Se genera alerta conforme a regla configurada.
Las cantidades mínimas, máximas y criterios de demanda deben proceder de reglas aprobadas, no de valores inventados en los tests.
12.4 MOD-04 – Disponibilidad y perfiles docentes
ID	Caso	Prioridad	Resultado esperado
TC-DIS-001	Registrar disponibilidad válida	P0	Se guarda vinculada al docente y periodo.
TC-DIS-002	Registrar rango con hora final menor o igual a inicial	P1	Se rechaza.
TC-DIS-003	Registrar disponibilidad duplicada	P2	Se controla según regla de duplicidad definida.
TC-DIS-004	Consultar disponibilidad de docente	P1	Se devuelve información autorizada.
TC-DIS-005	Registrar perfil docente	P1	Se conserva perfil y vigencia.
TC-DIS-006	Validar docente que cumple requisito	P0	El evaluador devuelve compatibilidad positiva.
TC-DIS-007	Validar docente que no cumple requisito	P0	El evaluador devuelve incompatibilidad.
TC-DIS-008	Consultar disponibilidad de otro docente sin permiso	P0	Se deniega o limita la información.
TC-DIS-009	Modificar disponibilidad histórica	P1	Se conserva historial cuando corresponda.
TC-DIS-010	Registrar evidencia de perfil	P2	Se conserva referencia y trazabilidad.
12.5 MOD-05 – Reglas de carga lectiva
ID	Caso	Prioridad	Resultado esperado
TC-REG-001	Registrar regla válida	P0	Se guarda con vigencia y alcance definidos.
TC-REG-002	Registrar regla con rango inválido	P0	Se rechaza.
TC-REG-003	Consultar regla vigente	P0	Se aplica la regla correspondiente al periodo.
TC-REG-004	Modificar regla utilizada en versión histórica	P0	No altera retroactivamente el resultado histórico sin procedimiento explícito.
TC-REG-005	Evaluar límite aplicable	P0	El cálculo usa el parámetro vigente y aprobado.
TC-REG-006	Evaluar ausencia de regla requerida	P0	La operación se bloquea o solicita configuración; no inventa un valor.
TC-REG-007	Evaluar regla fuera de vigencia	P1	No se aplica a periodos fuera de su vigencia.
Se debe probar el versionado de reglas si el diseño final lo incorpora. Si todavía no está definido, el caso queda pendiente de especificación.
12.6 MOD-06 – Asignaciones
ID	Caso	Prioridad	Resultado esperado
TC-ASI-001	Crear propuesta de carga	P0	Se crea en estado inicial válido.
TC-ASI-002	Crear primera versión	P0	La versión queda asociada a la propuesta.
TC-ASI-003	Asignar docente compatible	P0	La asignación se registra.
TC-ASI-004	Asignar docente incompatible	P0	La asignación se rechaza.
TC-ASI-005	Asignar docente no disponible	P0	Se detecta y rechaza el conflicto según política.
TC-ASI-006	Asignar docente con solapamiento	P0	Se detecta el solapamiento.
TC-ASI-007	Asignar a sección inexistente	P0	Se rechaza por integridad.
TC-ASI-008	Calcular carga lectiva	P0	El cálculo coincide con la regla institucional aprobada.
TC-ASI-009	Superar límite aplicable	P0	Se genera bloqueo o alerta según regla formal.
TC-ASI-010	No alcanzar mínimo aplicable	P1	Se identifica el incumplimiento según política.
TC-ASI-011	Evitar doble conteo de componente	P0	El sistema impide contar dos veces la misma carga.
TC-ASI-012	Registrar bloques horarios válidos	P1	Se guardan vinculados a la asignación.
TC-ASI-013	Registrar bloque horario inválido	P1	Se rechaza.
TC-ASI-014	Modificar asignación de versión editable	P1	Se actualiza respetando reglas.
TC-ASI-015	Modificar asignación de versión bloqueada	P0	Se rechaza.
TC-ASI-016	Crear dos asignaciones concurrentes incompatibles	P0	No se confirma una combinación que viole la regla.
TC-ASI-017	Consultar asignaciones por docente	P1	Se devuelven asignaciones correctas.
TC-ASI-018	Consultar asignaciones por sección	P1	Se devuelven asignaciones correctas.
Pruebas unitarias de cálculo
El cálculo de horas debe cubrir:
Cero horas.
Valores positivos válidos.
Límites exactos.
Fracciones, si la unidad institucional las permite.
Teoría y práctica.
Equivalencias, si están aprobadas.
Doble conteo.
Redondeo.
Cambio de regla entre periodos.
Valores nulos o incompletos.
La definición de hora lectiva, equivalencias y redondeos debe confirmarse con la Facultad antes de fijar resultados esperados numéricos.
12.7 MOD-07 – Revisión y aprobación
ID	Caso	Prioridad	Resultado esperado
TC-REV-001	Enviar versión editable a revisión	P0	Cambia al estado definido y se registra el envío.
TC-REV-002	Enviar versión incompleta	P0	Se bloquea o se informa incumplimiento.
TC-REV-003	Usuario sin permiso intenta enviar	P0	Se deniega.
TC-REV-004	Editar versión en revisión	P0	Se bloquea según política.
TC-REV-005	Revisor registra dictamen conforme	P0	Se registra dictamen y actor.
TC-REV-006	Revisor registra observaciones	P0	Se guardan observaciones asociadas a la versión.
TC-REV-007	Devolver versión observada	P0	Se registra devolución.
TC-REV-008	Crear nueva versión tras devolución	P0	Se conserva versión anterior y se genera nueva.
TC-REV-009	Aprobar sin revisión requerida	P0	Se impide la aprobación.
TC-REV-010	Usuario no autorizado intenta aprobar	P0	Se deniega.
TC-REV-011	Aprobar versión revisada conforme	P0	Se registra aprobación de la versión exacta.
TC-REV-012	Rechazar versión	P1	Se registra decisión y motivo, si es obligatorio.
TC-REV-013	Aprobar dos veces la misma versión	P0	Se evita duplicidad o transición inválida.
TC-REV-014	Alterar una versión aprobada	P0	Se impide modificación directa.
TC-REV-015	Consultar historial de versiones	P1	Se muestran versiones y estados correctos.
TC-REV-016	Revisar versión desactualizada	P0	Se detecta conflicto y no se aplica decisión a otra versión.
Invariantes de aprobación
La decisión debe referenciar una versión concreta.
El usuario debe tener permiso.
La transición debe ser válida.
La revisión requerida debe existir.
La versión no debe haber sido sustituida por otra versión vigente.
La decisión debe conservar fecha, actor y resultado.
La operación debe ser atómica.
12.8 MOD-08 – Reportes e indicadores
ID	Caso	Prioridad	Resultado esperado
TC-REP-001	Consultar cobertura por periodo	P1	Los valores corresponden a la demanda y asignaciones del periodo.
TC-REP-002	Consultar carga por docente	P1	El total coincide con asignaciones aplicables.
TC-REP-003	Consultar alertas	P1	Se muestran incumplimientos detectados.
TC-REP-004	Filtrar por periodo	P1	Solo se incluyen datos del periodo.
TC-REP-005	Filtrar por docente	P2	Se muestran datos del docente seleccionado.
TC-REP-006	Exportar CSV autorizado	P2	El archivo contiene datos correctos y autorizados.
TC-REP-007	Exportar PDF autorizado	P2	El documento respeta formato y contenido definido.
TC-REP-008	Exportar sin permiso	P0	Se deniega la operación.
TC-REP-009	Consultar periodo sin datos	P2	Se muestra resultado vacío controlado.
TC-REP-010	Comparar indicador con fuente	P1	Los totales coinciden con el cálculo de referencia.
12.9 MOD-09 – Auditoría y trazabilidad
ID	Caso	Prioridad	Resultado esperado
TC-AUD-001	Registrar acción crítica	P0	Se genera evento de auditoría.
TC-AUD-002	Consultar auditoría con permiso	P1	Se muestran registros autorizados.
TC-AUD-003	Consultar auditoría sin permiso	P0	Se deniega.
TC-AUD-004	Verificar actor y fecha	P0	Los metadatos son correctos.
TC-AUD-005	Verificar valores anteriores y posteriores	P1	Se conserva el detalle permitido.
TC-AUD-006	Intentar modificar auditoría desde usuario ordinario	P0	Se impide.
TC-AUD-007	Verificar que no se registren secretos	P0	No aparecen contraseñas, tokens ni credenciales.
TC-AUD-008	Correlacionar operación con solicitud	P2	Se puede localizar mediante identificador de correlación.
---
13. Pruebas de integración y persistencia
13.1 Integridad referencial
Verificar:
No insertar asignaciones con docentes inexistentes.
No insertar asignaciones con secciones inexistentes.
No asociar componentes a secciones inexistentes.
No asociar versiones a propuestas inexistentes.
No registrar revisiones sobre versiones inexistentes.
No registrar aprobaciones sobre versiones inexistentes.
Respetar las restricciones de unicidad.
Respetar restricciones de rango y fechas.
Evitar eliminaciones que destruyan historial necesario.
13.2 Transacciones
ID	Escenario	Resultado esperado
IT-DB-001	Error al guardar propuesta y versión	Se revierte toda la operación.
IT-DB-002	Error al guardar asignación y horario	No queda información parcial.
IT-DB-003	Error al registrar dictamen	No se modifica indebidamente el estado.
IT-DB-004	Error durante aprobación	No queda aprobación parcial.
IT-DB-005	Violación de clave foránea	La base rechaza la operación.
IT-DB-006	Violación de unicidad	La base rechaza el duplicado.
IT-DB-007	Migración sobre base de prueba	La estructura queda en la versión esperada.
IT-DB-008	Restauración de respaldo	Se recupera información verificable.
13.3 Concurrencia
Probar:
Dos operadores editando la misma propuesta.
Dos solicitudes creando asignaciones incompatibles.
Dos solicitudes enviando la misma versión a revisión.
Dos solicitudes aprobando simultáneamente.
Consulta de reportes mientras se registran asignaciones.
Actualización de disponibilidad mientras se valida una asignación.
Resultado esperado: no deben producirse sobrescrituras silenciosas, estados imposibles ni violaciones de invariantes. La estrategia técnica concreta —bloqueo optimista, bloqueos de fila o aislamiento transaccional— debe definirse en implementación y validarse mediante pruebas.
---
14. Pruebas de arquitectura
Estas pruebas verifican que el código respete las decisiones arquitectónicas.
ID	Regla	Resultado esperado
ARC-001	Dominio no importa NestJS	Sin dependencias del framework.
ARC-002	Dominio no importa Prisma	Sin dependencias del ORM.
ARC-003	Presentación no contiene reglas de negocio	Controladores delegan en casos de uso.
ARC-004	Módulos no acceden a repositorios privados ajenos	Dependencias mediante contratos.
ARC-005	No existen ciclos entre módulos	Grafo de dependencias acíclico.
ARC-006	DTO no son entidades ORM	Contratos independientes.
ARC-007	Casos de uso prueban reglas críticas	Suite automatizada disponible.
ARC-008	Infraestructura implementa puertos	Adaptadores sustituibles.
Se pueden automatizar mediante reglas de lint, análisis de dependencias y pruebas de arquitectura.
---
15. Pruebas de seguridad
15.1 Autenticación y sesión
Credenciales incorrectas.
Usuario desactivado.
Sesión expirada.
Cierre de sesión.
Revocación de sesión.
Protección ante intentos repetidos.
Recuperación de contraseña, si se implementa.
Cookies seguras, si se utilizan.
Protección CSRF cuando corresponda.
15.2 Autorización
Acceso horizontal: un usuario intenta acceder a datos de otro usuario o ámbito.
Acceso vertical: un rol de menor privilegio intenta ejecutar una operación administrativa.
Acceso directo a endpoint protegido.
Manipulación de identificadores.
Exportación sin permiso.
Consulta de auditoría sin permiso.
Aprobación por usuario no autorizado.
Modificación de versión bloqueada.
15.3 Validación de entradas
Probar:
Cadenas excesivamente largas.
Caracteres especiales.
Datos malformados.
Tipos incorrectos.
Campos adicionales no permitidos.
Valores nulos.
Inyección SQL.
XSS almacenado y reflejado.
Inyección en filtros y ordenamiento.
Manipulación de nombres de archivo y rutas.
15.4 Seguridad de archivos
Si se habilita almacenamiento documental:
Rechazar extensiones no permitidas.
Validar tipo real del archivo, no solo extensión.
Limitar tamaño según política.
Evitar ejecución de archivos.
Generar nombres internos seguros.
Comprobar permisos de descarga.
Analizar archivos con herramientas antimalware si la infraestructura lo permite.
No exponer rutas físicas internas.
15.5 Configuración y dependencias
No exponer variables de entorno.
No incluir secretos en repositorios.
Revisar dependencias vulnerables.
Mantener versiones soportadas.
Configurar cabeceras HTTP apropiadas.
Desactivar mensajes de error internos en producción.
Restringir CORS a orígenes autorizados.
Limitar exposición de servicios internos.
15.6 Referencias de seguridad
Se recomienda utilizar OWASP ASVS como catálogo de controles verificables y OWASP Top 10 como referencia de riesgos web. El nivel de verificación requerido debe definirse según el riesgo institucional y el análisis de amenazas; no se debe declarar cumplimiento sin evidencia.
---
16. Pruebas de rendimiento y capacidad
16.1 Objetivos
Medir latencia de operaciones frecuentes.
Verificar comportamiento con usuarios concurrentes.
Detectar consultas lentas.
Medir generación de reportes.
Evaluar consumo de CPU, memoria y conexiones.
Identificar degradación bajo carga sostenida.
16.2 Escenarios
ID	Escenario	Métrica
PERF-001	Inicio de sesión concurrente	Latencia y tasa de éxito
PERF-002	Consulta de docentes	Tiempo de respuesta
PERF-003	Consulta de asignaciones	Tiempo y consumo de DB
PERF-004	Registro de asignaciones	Throughput y errores
PERF-005	Validación de conflictos	Latencia y consistencia
PERF-006	Consulta de reportes	Tiempo de generación
PERF-007	Exportación de reportes	Tiempo y memoria
PERF-008	Carga sostenida	Estabilidad y recursos
PERF-009	Pico de concurrencia	Errores y recuperación
PERF-010	Consultas concurrentes y escrituras	Contención y bloqueos
16.3 Objetivos iniciales propuestos
Los siguientes valores son hipótesis de partida, no compromisos institucionales:
Indicador	Objetivo preliminar
API de consulta común	p95 ≤ 3 segundos
Operaciones transaccionales comunes	p95 ≤ 3 segundos, excluyendo procesos externos o reportes pesados
Errores inesperados bajo carga objetivo	< 1%
Pruebas de carga	Deben utilizar una concurrencia acordada con TI
Estabilidad	Sin crecimiento sostenido e injustificado de memoria o conexiones
Los límites deben validarse con el volumen esperado de usuarios, datos, infraestructura y acuerdos de servicio.
16.4 Tipos de carga
Carga normal: patrón esperado de uso.
Estrés: superar gradualmente la carga objetivo para identificar límites.
Pico: incremento repentino de solicitudes.
Resistencia: carga sostenida durante un periodo representativo.
Volumen: grandes cantidades de registros para consultas y reportes.
No se deben ejecutar pruebas destructivas o de estrés sobre producción sin autorización expresa y plan de contingencia.
---
17. Pruebas de compatibilidad, interfaz y accesibilidad
17.1 Navegadores
El conjunto de referencia debe incluir versiones soportadas y vigentes de:
Google Chrome.
Microsoft Edge.
Mozilla Firefox.
Safari u otros navegadores se incluirán si la institución confirma su uso como requisito.
17.2 Resoluciones
Verificar como mínimo:
Escritorio de resolución amplia.
Portátil.
Tablet, si está dentro del alcance.
Móvil, si se aprueba soporte móvil.
La prioridad del sistema es la operación administrativa; la adaptación móvil debe definirse como requisito y no asumirse.
17.3 Accesibilidad
Navegación por teclado.
Indicador visible de foco.
Etiquetas asociadas a campos.
Mensajes de error comprensibles.
Contraste suficiente.
Estructura semántica.
Uso adecuado de encabezados.
No depender exclusivamente del color.
Tablas con encabezados identificables.
Diálogos con foco administrado.
Se recomienda tomar WCAG 2.2 nivel AA como referencia de evaluación, sujeto a la política institucional.
---
18. Pruebas de aceptación de usuario (UAT)
La aceptación debe ser realizada por representantes autorizados de la Facultad.
18.1 Escenario UAT-001 – Preparar periodo académico
Actor: operador de carga lectiva.
Iniciar sesión.
Seleccionar periodo.
Verificar catálogos.
Registrar o consultar asignaturas y secciones.
Registrar demanda.
Adjuntar o referenciar evidencia cuando corresponda.
Resultado esperado: el periodo y la demanda quedan registrados con integridad y trazabilidad.
18.2 Escenario UAT-002 – Preparar disponibilidad y perfiles
Actor: operador de carga lectiva.
Consultar docentes.
Registrar disponibilidad documentada.
Registrar o verificar perfil.
Consultar requisitos asociados.
Revisar alertas de información incompleta.
Resultado esperado: la información queda disponible para validar asignaciones.
18.3 Escenario UAT-003 – Elaborar propuesta
Actor: operador de carga lectiva.
Crear propuesta.
Generar versión.
Seleccionar demanda.
Asignar docentes.
Validar disponibilidad y perfil.
Revisar carga y conflictos.
Guardar borrador.
Resultado esperado: la propuesta contiene asignaciones válidas o muestra de forma clara los incumplimientos.
18.4 Escenario UAT-004 – Revisar propuesta
Actor: responsable académico.
Consultar versiones pendientes.
Abrir una versión.
Revisar asignaciones y cobertura.
Registrar dictamen.
Añadir observaciones si corresponde.
Devolver o marcar conforme según el flujo aprobado.
Resultado esperado: el dictamen queda asociado a la versión exacta y se conserva evidencia.
18.5 Escenario UAT-005 – Corregir propuesta
Actor: operador de carga lectiva.
Consultar observaciones.
Crear nueva versión.
Corregir asignaciones.
Ejecutar validaciones.
Reenviar a revisión.
Resultado esperado: la versión anterior se conserva y la nueva versión refleja las correcciones.
18.6 Escenario UAT-006 – Aprobar propuesta
Actor: autoridad aprobadora.
Consultar versión revisada.
Verificar estado y dictamen.
Aprobar o rechazar según atribuciones.
Consultar constancia de decisión.
Resultado esperado: la decisión queda registrada sobre la versión exacta, con actor y fecha.
18.7 Escenario UAT-007 – Consultar reportes
Actor: consulta institucional o auditor.
Seleccionar periodo.
Consultar cobertura.
Consultar carga docente.
Revisar alertas.
Exportar si tiene permiso.
Verificar consistencia con datos fuente.
Resultado esperado: los indicadores coinciden con la información autorizada y el alcance del reporte.
18.8 Registro de aceptación
Cada escenario debe registrar:
Usuario que valida.
Fecha.
Versión del sistema.
Datos de prueba.
Resultado.
Observaciones.
Evidencias.
Aprobación o rechazo.
Defectos pendientes.
La aceptación de usuarios no sustituye pruebas técnicas, de seguridad ni de integridad.
---
19. Matriz de trazabilidad RF-001 a RF-032
La siguiente matriz relaciona los requerimientos funcionales identificados en el análisis con los grupos de pruebas de este informe. Los títulos son síntesis de trazabilidad; la descripción normativa exacta debe tomarse del documento de requerimientos vigente.
RF	Área / comportamiento	Casos relacionados
RF-001	Autenticación	TC-SEG-001 a TC-SEG-004, SEC-AUTH
RF-002	Autorización	TC-SEG-005 a TC-SEG-012, SEC-AUTHZ
RF-003	Administración de usuarios	TC-SEG-007 a TC-SEG-009
RF-004	Gestión de periodos	TC-CAT-001 a TC-CAT-003
RF-005	Gestión de asignaturas	TC-CAT-004
RF-006	Gestión de docentes	TC-CAT-005
RF-007	Gestión de secciones	TC-CAT-006 y TC-CAT-007
RF-008	Componentes de sección	TC-CAT-008
RF-009	Registro de demanda	TC-DEM-001 a TC-DEM-008
RF-010	Secciones incompletas	TC-DEM-009 y pruebas de reportes
RF-011	Disponibilidad docente	TC-DIS-001 a TC-DIS-004
RF-012	Consulta de disponibilidad	TC-DIS-004 y TC-DIS-008
RF-013	Perfiles docentes	TC-DIS-005 a TC-DIS-007
RF-014	Rangos de horas	TC-DIS-002 y TC-REG
RF-015	Asignaciones	TC-ASI-001 a TC-ASI-003
RF-016	Cálculo de horas	TC-ASI-008 y pruebas unitarias de cálculo
RF-017	Solapamientos	TC-ASI-006 y PERF/IT de concurrencia
RF-018	Disponibilidad	TC-ASI-005
RF-019	Perfil	TC-ASI-004 y TC-DIS-006/007
RF-020	Exceso o defecto	TC-ASI-009 y TC-ASI-010
RF-021	No doble conteo	TC-ASI-011
RF-022	Versiones de propuestas	TC-ASI-002 y TC-REV-008/015
RF-023	Envío a revisión y bloqueo	TC-REV-001 a TC-REV-004
RF-024	Dictamen	TC-REV-005 y TC-REV-006
RF-025	Devolución y nueva versión	TC-REV-007 y TC-REV-008
RF-026	Aprobación o rechazo condicionado a revisión	TC-REV-009 a TC-REV-014
RF-027	Cobertura	TC-REP-001
RF-028	Carga docente y alertas	TC-REP-002 y TC-REP-003
RF-029	Exportación CSV/PDF	TC-REP-006 a TC-REP-008
RF-030	Auditoría	TC-AUD-001 a TC-AUD-008
RF-031	Datos de indicadores	TC-REP-001 a TC-REP-005 y TC-REP-010
RF-032	Exportación de evidencia	TC-REP-006 a TC-REP-008 y pruebas de archivos
La trazabilidad debe actualizarse cuando cambien los requerimientos o se agreguen casos. Un RF sin casos asociados representa una brecha de cobertura de pruebas.
---
20. Pruebas no funcionales y trazabilidad RNF
Los RNF-001 a RNF-015 deben vincularse con sus descripciones exactas en el documento de requisitos no funcionales vigente. La siguiente tabla es una agrupación temática basada en los atributos identificados en el análisis; debe cotejarse con la numeración y redacción oficial antes de aprobarla.
Atributo	Pruebas propuestas	Evidencia
Seguridad de comunicaciones y contraseñas	SEC-AUTH, configuración TLS y revisión de hash	Reporte de seguridad y configuración
Autorización en servidor	SEC-AUTHZ	Matriz de permisos y resultados
Integridad	IT-DB, ARC y casos de reglas	Reporte de integridad
Rendimiento	PERF-001 a PERF-010	Informe de carga
Disponibilidad	Pruebas operativas y monitoreo	Reporte de disponibilidad
Compatibilidad	Matriz de navegadores	Evidencia por navegador
Respaldo	Backup/restore	Acta de restauración
Trazabilidad	TC-AUD	Registros de auditoría
Privacidad	Revisión de acceso y datos	Lista de verificación
Mantenibilidad	Análisis estático y pruebas de arquitectura	Reportes de calidad
Consistencia	Transacciones y concurrencia	Evidencias de integración
Escalabilidad	Carga y análisis de capacidad	Informe de rendimiento
No debe atribuirse un identificador RNF específico a un atributo sin cotejar el documento oficial. Esta matriz debe completarse con la correspondencia exacta antes de la línea base de QA.
---
21. Criterios de entrada y salida
21.1 Entrada a pruebas unitarias
Código implementado.
Reglas de negocio definidas.
Dependencias disponibles.
Casos y resultados esperados identificados.
Entorno de ejecución configurado.
21.2 Salida de pruebas unitarias
Todas las pruebas críticas ejecutadas.
Sin fallos P0 o P1 conocidos.
Cobertura de reglas críticas documentada.
Resultados reproducibles.
21.3 Entrada a integración
Pruebas unitarias aprobadas.
Base de datos de prueba disponible.
Migraciones aplicables.
Adaptadores implementados.
Datos semilla controlados.
21.4 Salida de integración
Transacciones críticas verificadas.
Restricciones de integridad aprobadas.
No existen fallos bloqueantes.
Evidencias adjuntas.
21.5 Entrada a pruebas de sistema/E2E
Frontend y backend integrados.
Contratos de API disponibles.
Ambiente QA estable.
Usuarios y datos de prueba configurados.
Flujos de aceptación definidos.
21.6 Salida de sistema/E2E
Flujos críticos ejecutados.
Sin defectos bloqueantes o críticos abiertos.
Regresión ejecutada.
Resultados registrados.
21.7 Salida a producción
Aceptación institucional firmada.
Pruebas de seguridad completadas.
Pruebas de rendimiento aceptadas.
Respaldos y restauración verificados.
Plan de despliegue y reversión aprobado.
Monitoreo operativo habilitado.
Defectos residuales aceptados formalmente.
Documentación operativa entregada.
---
22. Cobertura y métricas de calidad
22.1 Métricas propuestas
Métrica	Cálculo	Uso
Cobertura de requerimientos	RF con casos / RF en alcance × 100	Verificar trazabilidad
Cobertura de ejecución	Casos ejecutados / casos planificados × 100	Medir avance
Tasa de aprobación	Casos aprobados / casos ejecutados × 100	Medir resultado
Densidad de defectos	Defectos / tamaño del producto	Observar calidad
Defectos por severidad	Conteo por severidad	Priorizar correcciones
Tasa de regresión	Casos de regresión fallidos / ejecutados	Detectar impacto de cambios
Cobertura de código	Código cubierto / código instrumentado	Identificar áreas no probadas
Tiempo de respuesta p95	Percentil 95 de latencia	Evaluar rendimiento
Tasa de errores	Solicitudes fallidas / total de solicitudes	Evaluar estabilidad
22.2 Objetivos preliminares
Los siguientes valores son propuestas para discusión:
100% de RF en alcance con al menos un caso de prueba asociado.
100% de casos P0 ejecutados antes de producción.
100% de casos P0 aprobados para liberar.
0 defectos bloqueantes o críticos abiertos al liberar.
Cobertura de pruebas unitarias orientativa de 80% en lógica de dominio crítica.
100% de transiciones críticas de propuestas y aprobaciones cubiertas.
100% de endpoints sensibles con pruebas de autorización.
No se debe optimizar cobertura de código a costa de calidad de escenarios. Los criterios deben aprobarse por el líder técnico y el responsable de QA.
---
23. Gestión de defectos
23.1 Ciclo de vida
```mermaid
flowchart TD
    A["Defecto detectado"] --> B["Registrar evidencia"]
    B --> C["Clasificar severidad y prioridad"]
    C --> D["Asignar responsable"]
    D --> E["Corregir"]
    E --> F["Reprobar caso original"]
    F --> G["Ejecutar regresión"]
    G --> H{"¿Corregido?"}
    H -->|No| D
    H -->|Sí| I["Cerrar defecto"]
```
23.2 Información mínima del defecto
Identificador.
Título.
Ambiente.
Versión/build.
Módulo.
Caso de prueba.
Pasos para reproducir.
Resultado esperado.
Resultado real.
Severidad.
Prioridad.
Evidencia.
Responsable.
Estado.
Fecha de detección y cierre.
23.3 Reglas
Todo defecto debe poder reproducirse o incluir evidencia suficiente.
Los defectos de seguridad e integridad se priorizan.
Una corrección debe volver a probar el caso que falló.
Las correcciones de procesos críticos deben ejecutar regresión relacionada.
No cerrar defectos sin evidencia de corrección.
Las excepciones de salida deben ser aprobadas y documentadas.
---
24. Automatización de pruebas
24.1 Herramientas candidatas
Área	Herramienta candidata	Uso
Backend unitario	Jest o Vitest	Dominio y aplicación
API / HTTP	Supertest	Endpoints y middleware
Frontend unitario	Vitest	Componentes y lógica
Componentes UI	Testing Library	Interacción y accesibilidad
E2E	Playwright	Flujos completos
Rendimiento	k6	Carga y concurrencia
Seguridad dinámica	OWASP ZAP	Detección dinámica de riesgos web
Dependencias	Auditoría del gestor y escáner SCA	Vulnerabilidades conocidas
Calidad estática	ESLint y TypeScript	Errores y convenciones
Base de datos	PostgreSQL de prueba	Integración real
La selección final depende del stack aprobado. No es necesario instalar todas las herramientas desde el primer sprint.
24.2 Pipeline recomendado
```mermaid
flowchart TD
    A["Commit / Pull Request"] --> B["Instalación reproducible"]
    B --> C["Lint y análisis estático"]
    C --> D["Pruebas unitarias"]
    D --> E["Pruebas de integración"]
    E --> F["Build frontend y backend"]
    F --> G["Análisis de dependencias y seguridad"]
    G --> H["Despliegue en QA"]
    H --> I["Pruebas API y E2E"]
    I --> J{"¿Aprobado?"}
    J -->|No| K["Bloquear entrega y registrar defectos"]
    J -->|Sí| L["Aprobación de despliegue"]
```
24.3 Criterios del pipeline
Un fallo de pruebas P0 bloquea la integración.
Las migraciones deben validarse.
No desplegar secretos en imágenes.
Conservar reportes de ejecución.
Identificar el commit y versión probados.
Separar pruebas rápidas de pruebas extensas.
Las pruebas de rendimiento y seguridad intensivas se ejecutan en ambientes controlados.
---
25. Evidencias y entregables de QA
Cada ciclo de pruebas debe producir:
Plan de pruebas vigente.
Matriz de trazabilidad RF/RNF.
Casos de prueba.
Datos de prueba y su versión.
Registro de ejecución.
Evidencias por caso.
Reporte de defectos.
Informe de pruebas unitarias.
Informe de integración.
Informe de API y E2E.
Informe de seguridad.
Informe de rendimiento.
Acta de aceptación de usuario.
Informe de cierre y recomendación de liberación.
25.1 Evidencias aceptables
Capturas de pantalla.
Respuestas HTTP.
Logs sanitizados.
Consultas de verificación de base de datos.
Reportes de herramientas.
Grabaciones de flujo cuando sea necesario.
Resultados de pipeline.
Actas firmadas por responsables.
No incluir credenciales, tokens, datos personales innecesarios ni secretos en las evidencias.
---
26. Plan de ejecución por fases o sprints
El orden exacto se adaptará al backlog y al plan de desarrollo.
Fase	Funcionalidad	Pruebas principales	Entregable de QA
0	Arquitectura y fundaciones	Arquitectura, configuración, conexión DB, CI	Informe de prueba de concepto
1	Seguridad y usuarios	Unitarias, API, autorización, seguridad	Matriz de permisos aprobada
2	Catálogos	Funcionales, integridad, API	Reporte de catálogos
3	Demanda	Reglas, integridad, aceptación	Reporte de demanda
4	Disponibilidad y perfiles	Unitarias, integración, compatibilidad	Reporte de validaciones
5	Reglas de carga y asignaciones	Cálculos, conflictos, concurrencia	Evidencia de reglas críticas
6	Versiones y revisión	Estados, transacciones, permisos, E2E	Evidencia de ciclo de versiones
7	Aprobación y reportes	Aprobación, indicadores, exportaciones	Informe funcional integrado
8	Endurecimiento	Seguridad, rendimiento, recuperación, regresión	Informe final de QA
26.1 Definición de terminado (Definition of Done)
Una historia o funcionalidad se considera terminada cuando:
Cumple criterios de aceptación.
Incluye validación backend.
Tiene pruebas unitarias donde corresponda.
Tiene pruebas de integración para persistencia o transacciones relevantes.
Respeta arquitectura y permisos.
No introduce defectos bloqueantes.
Tiene documentación actualizada.
Se revisó el código.
El pipeline está aprobado.
La evidencia queda vinculada al requerimiento.
---
27. Riesgos específicos de pruebas
Riesgo	Consecuencia	Mitigación
Reglas académicas incompletas	Resultados esperados ambiguos	Resolver reglas con responsables antes de aprobar casos
Datos de prueba irreales	Falsa confianza en resultados	Crear escenarios representativos y sintéticos
Solo pruebas E2E	Diagnóstico lento y baja cobertura de reglas	Priorizar unitarias y API
Solo cobertura de código	Reglas importantes pueden no probarse	Medir cobertura de requisitos y escenarios
Pruebas de concurrencia omitidas	Duplicidad o conflictos	Diseñar escenarios concurrentes
Permisos probados solo en frontend	Acceso indebido a API	Probar endpoints directamente
Cambios sin regresión	Fallos en módulos existentes	Pipeline automatizado
Datos reales en QA	Exposición de información	Anonimización y control de acceso
Restauración no probada	Respaldo inutilizable	Simulacros periódicos
Criterios de rendimiento inventados	Aceptación inadecuada	Acordar capacidad y SLO con TI
---
28. Criterios de liberación (Go / No-Go)
28.1 Go
La liberación puede recomendarse cuando:
Los RF en alcance tienen trazabilidad.
Los casos P0 y P1 requeridos están ejecutados y aprobados.
No existen defectos bloqueantes o críticos abiertos.
La matriz de permisos está aprobada.
Las reglas críticas de asignación y aprobación están verificadas.
Las transacciones y restricciones están probadas.
La regresión está aprobada.
Seguridad y rendimiento cumplen los criterios acordados.
El respaldo y la restauración han sido verificados.
Los usuarios responsables han aceptado el flujo.
Existe plan de despliegue, monitoreo y reversión.
28.2 No-Go
No se recomienda liberar cuando:
Existen defectos que permiten acceso no autorizado.
Se puede aprobar una versión sin cumplir las condiciones requeridas.
Se producen cálculos académicos incorrectos.
Se pierde o sobrescribe historial.
Existen fallos de integridad o transacciones críticas.
No se puede restaurar un respaldo.
No existe evidencia de aceptación de los procesos esenciales.
Hay vulnerabilidades críticas sin tratamiento aprobado.
Las excepciones deben tener evaluación de riesgo, responsable y aceptación formal.
---
29. Checklist final de QA
Requerimientos y cobertura
[ ] RF-001 a RF-032 revisados contra el documento vigente.
[ ] Cada RF en alcance tiene casos asociados.
[ ] RNF-001 a RNF-015 cotejados con su redacción oficial.
[ ] Reglas institucionales pendientes identificadas.
[ ] Historias de usuario y criterios de aceptación vinculados.
Funcionalidad
[ ] Seguridad y permisos.
[ ] Catálogos.
[ ] Demanda.
[ ] Disponibilidad y perfiles.
[ ] Reglas de carga.
[ ] Asignaciones.
[ ] Versiones.
[ ] Revisión.
[ ] Aprobación.
[ ] Reportes.
[ ] Auditoría.
Calidad técnica
[ ] Pruebas unitarias.
[ ] Pruebas de integración.
[ ] Pruebas API.
[ ] Pruebas E2E.
[ ] Pruebas de regresión.
[ ] Pruebas de concurrencia.
[ ] Pruebas de seguridad.
[ ] Pruebas de rendimiento.
[ ] Pruebas de compatibilidad.
[ ] Pruebas de accesibilidad.
Operación
[ ] Ambientes configurados.
[ ] Migraciones revisadas.
[ ] Secretos protegidos.
[ ] Respaldos ejecutados.
[ ] Restauración verificada.
[ ] Monitoreo habilitado.
[ ] Plan de reversión.
[ ] Aceptación institucional.
---
30. Conclusiones
El sistema requiere una estrategia de pruebas orientada al riesgo y a la integridad del proceso académico. Las áreas de mayor criticidad son asignaciones, cálculos de carga, disponibilidad, perfiles, solapamientos, versionado, revisión, aprobación, autorización y auditoría.
La estrategia propuesta combina pruebas unitarias de dominio, integración con PostgreSQL, pruebas de API, E2E, seguridad, rendimiento y aceptación institucional. Esta combinación permite verificar tanto reglas aisladas como procesos completos.
La arquitectura de monolito modular facilita probar los módulos por separado y también validar sus interacciones mediante contratos. La separación entre dominio, aplicación, infraestructura y presentación permite aislar las reglas de negocio de frameworks y mecanismos externos.
La liberación no debe depender únicamente de que la aplicación funcione visualmente o de que alcance un porcentaje de cobertura. Debe existir evidencia de que los requerimientos están cubiertos, las reglas institucionales se aplican correctamente, los permisos son efectivos, el historial se conserva y la operación puede recuperarse ante fallos.
Recomendación: aprobar este plan como línea base de QA después de cotejarlo con los documentos oficiales RF/RNF, las reglas de negocio y el procedimiento institucional de carga lectiva. Los objetivos cuantitativos y las reglas aún no validadas deben cerrarse antes de establecer criterios contractuales de aceptación.
---
31. Referencias técnicas
ISTQB. Certified Tester Foundation Level – Syllabus. https://www.istqb.org/
OWASP Foundation. Application Security Verification Standard (ASVS). https://owasp.org/www-project-application-security-verification-standard/
OWASP Foundation. Web Security Testing Guide. https://owasp.org/www-project-web-security-testing-guide/
OWASP Foundation. Top 10 Web Application Security Risks. https://owasp.org/www-project-top-ten/
Playwright. Documentation. https://playwright.dev/docs/intro
Jest. Documentation. https://jestjs.io/docs/getting-started
Vitest. Guide. https://vitest.dev/guide/
Testing Library. Guiding Principles. https://testing-library.com/docs/guiding-principles/
k6. Documentation. https://grafana.com/docs/k6/latest/
PostgreSQL. Documentation. https://www.postgresql.org/docs/
Prisma. Documentation. https://www.prisma.io/docs
W3C. Web Content Accessibility Guidelines (WCAG) 2.2. https://www.w3.org/TR/WCAG22/
OpenAPI Initiative. OpenAPI Specification. https://spec.openapis.org/oas/latest.html
Estas referencias proporcionan guías técnicas. La conformidad con un estándar o nivel de seguridad debe declararse solo después de ejecutar las verificaciones aplicables y conservar evidencia.
---
Anexo A. Plantilla de caso de prueba
```markdown
## TC-MOD-000 – Nombre del caso

- **Requerimiento:** RF-XXX
- **Módulo:** Nombre del módulo
- **Tipo:** Unitario / Integración / API / E2E / Seguridad
- **Prioridad:** P0 / P1 / P2 / P3
- **Precondiciones:**
  - Condición 1
  - Condición 2

### Datos de prueba
| Campo | Valor |
|---|---|
| Campo 1 | Valor controlado |

### Pasos
1. Acción inicial.
2. Acción siguiente.
3. Ejecutar operación.

### Resultado esperado
- Resultado verificable.

### Resultado real
- Completar durante ejecución.

### Evidencia
- Ruta o identificador de evidencia.

### Estado
Pendiente / Aprobado / Fallido / Bloqueado / No aplicable
```
Anexo B. Plantilla de reporte de ejecución
```markdown
# Reporte de ejecución de pruebas

- **Sistema:**
- **Versión / commit:**
- **Ambiente:**
- **Fecha:**
- **Responsable:**

## Resumen
| Estado | Cantidad |
|---|---:|
| Planificados | 0 |
| Ejecutados | 0 |
| Aprobados | 0 |
| Fallidos | 0 |
| Bloqueados | 0 |
| No aplicables | 0 |

## Resultados por módulo
| Módulo | Planificados | Aprobados | Fallidos | Bloqueados |
|---|---:|---:|---:|---:|

## Defectos
| ID | Severidad | Descripción | Estado |
|---|---|---|---|

## Evidencias
- Enlaces o identificadores de reportes.

## Recomendación
Go / No-Go / Go condicionado
```
Anexo C. Pendientes para cerrar la línea base
Cotejar los nombres y descripciones exactas de RF-001 a RF-032 con la última versión aprobada.
Cotejar la numeración y texto exacto de RNF-001 a RNF-015.
Confirmar topes, equivalencias y unidad de hora lectiva.
Confirmar si disponibilidad docente será registrada por operador, docente o ambos.
Confirmar estados oficiales de propuesta y versión.
Confirmar reglas de revisión, devolución y aprobación.
Confirmar formatos oficiales de exportación.
Definir volumen esperado y concurrencia.
Aprobar SLO de rendimiento, disponibilidad, RPO y RTO.
Aprobar navegadores, dispositivos y alcance de accesibilidad.
Aprobar matriz de roles y permisos.
Aprobar herramientas y versiones de pruebas.
Hasta cerrar estos puntos, los casos afectados deben conservar el estado pendiente de definición y no deben utilizar valores supuestos como criterios institucionales.