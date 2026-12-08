Informe de requerimientos funcionales
Sistema web de gestión de carga lectiva docente
Facultad de Medicina Humana -- Universidad Peruana Los Andes (UPLA)
Código del documento: RF-UPLA-001  
Versión: 1.0  
Estado: Especificación funcional basada en el documento fuente  
Fuente: Especificación técnica del MVP -- Sistema web de gestión de
carga lectiva docente, basada en el proyecto de investigación de Kely
Sedano Trillo.
---
1. Propósito
Este documento presenta los requerimientos funcionales del MVP del
Sistema Web de Gestión de Carga Lectiva Docente de la Facultad de
Medicina Humana de la UPLA.
Los requerimientos funcionales describen los servicios, operaciones y
comportamientos que el sistema debe ofrecer a sus usuarios. Constituyen
la referencia para el diseño de módulos, la implementación del backend y
frontend, la definición de contratos de API y la preparación de pruebas
funcionales y de aceptación.
La especificación fuente contiene 32 requerimientos funcionales,
identificados desde RF-001 hasta RF-032. Este informe conserva sus
códigos, prioridades, módulos y actores, desarrollando una explicación
descriptiva para facilitar su comprensión y posterior implementación.
2. Contexto funcional del sistema
El sistema tiene como finalidad centralizar la planificación de la carga
lectiva docente. Permitirá administrar los datos académicos necesarios,
registrar demanda y disponibilidad, asignar docentes a componentes de
sección, calcular horas, verificar restricciones, gestionar propuestas y
consultar reportes.
El producto deberá permitir completar el circuito de planificación de un
periodo académico desde el registro de la demanda de secciones hasta la
propuesta aprobada y los reportes de cobertura, sin depender de
consolidaciones manuales externas.
3. Actores del sistema
---
Código                  Actor                   Responsabilidad
---
ACT-01                  Administrador del       Gestiona usuarios,
sistema                 roles y parámetros; no
aprueba por defecto.
ACT-02                  Operador de carga       Registra catálogos,
lectiva /               demanda, disponibilidad
administrativo          documentada y
asignaciones; elabora
propuestas.
ACT-03                  Responsable académico / Revisa, observa y
revisor                 devuelve propuestas;
verifica reglas y
cobertura.
ACT-04                  Autoridad aprobadora    Aprueba o rechaza
versiones revisadas
según atribución
institucional.
ACT-05                  Docente                 Consulta su carga y
registra o confirma
disponibilidad si la
institución habilita
esta función.
ACT-06                  Consulta institucional  Accede en lectura a
/ auditor               reportes, estados y
evidencias autorizadas.
Nota de alcance: la participación del docente en el registro o
confirmación de disponibilidad y el actor de consulta
institucional/auditor se encuentran marcados como propuestas en la
especificación fuente. La separación entre revisor y autoridad
aprobadora también debe alinearse con el procedimiento formal de la
UPLA.
4. Módulos funcionales
---
Código                  Módulo                  Descripción
---
M01                     Acceso y roles          Autenticación,
autorización y
administración de
cuentas.
M02                     Catálogos académicos    Periodos, asignaturas,
docentes, ciclos y
secciones.
M03                     Demanda académica       Oferta prevista,
matrícula estimada,
grupos, horas y
sustento.
M04                     Disponibilidad y        Franjas, dedicación,
perfiles                topes y aptitud
docente.
M05                     Asignación de carga     Asignación de
teoría/práctica,
cálculo de horas y
alertas.
M06                     Revisión y aprobación   Versiones de
propuestas,
observaciones y
decisiones.
M07                     Cobertura, reportes y   Indicadores,
trazabilidad            exportación e
historial.
5. Catálogo de requerimientos funcionales
5.1. M01 -- Acceso y roles
RF-001. Autenticación de usuarios
Módulo: Acceso.
Prioridad: Alta.
Actores: ACT-01 a ACT-06.
Descripción: El sistema debe autenticar usuarios activos mediante
credenciales individuales y permitir cerrar sesión.
Comportamiento esperado: el usuario proporciona sus credenciales; el
sistema verifica la identidad y el estado de la cuenta. Si la
autenticación es válida, permite el acceso conforme a los permisos
asignados. El usuario debe poder finalizar su sesión.
RF-002. Autorización según roles y permisos
Módulo: Acceso.
Prioridad: Alta.
Actores: ACT-01.
Descripción: El sistema debe autorizar vistas y acciones según roles
y permisos configurados.
Comportamiento esperado: las opciones disponibles y las operaciones
ejecutables deben corresponder a los permisos del usuario. La
autorización debe aplicarse a las acciones, no limitarse a ocultar
elementos de la interfaz.
RF-003. Administración de usuarios y roles
Módulo: Acceso.
Prioridad: Alta.
Actores: ACT-01.
Descripción: El sistema debe permitir crear, editar y desactivar
usuarios, así como asignar roles, sin borrar el historial de los
usuarios.
Comportamiento esperado: el administrador podrá gestionar las
cuentas y sus roles. La desactivación deberá impedir el acceso según las
reglas de autenticación, conservando la referencia histórica del usuario
en las operaciones realizadas.
5.2. M02 -- Catálogos académicos
RF-004. Administración de periodos académicos
Módulo: Catálogos.
Prioridad: Alta.
Actores: ACT-02.
Descripción: El sistema debe permitir crear y administrar periodos
académicos con fechas, identificador único y estado.
Comportamiento esperado: el operador podrá registrar y consultar
periodos. Cada periodo deberá contar con identificación única, fechas y
un estado que permita reconocer su situación dentro del proceso
académico.
RF-005. Administración de asignaturas
Módulo: Catálogos.
Prioridad: Alta.
Actores: ACT-02.
Descripción: El sistema debe gestionar el catálogo de asignaturas
con código, nombre, ciclo y horas teóricas/prácticas requeridas.
Comportamiento esperado: el operador podrá registrar y mantener las
asignaturas y sus datos académicos. Las horas teóricas y prácticas
deberán conservarse diferenciadas.
RF-006. Administración de docentes
Módulo: Catálogos.
Prioridad: Alta.
Actores: ACT-02.
Descripción: El sistema debe gestionar docentes, tipo de dedicación
y datos académicos mínimos.
Comportamiento esperado: el operador podrá registrar y consultar los
datos necesarios para identificar a cada docente y relacionarlo
posteriormente con su disponibilidad, perfil y asignaciones.
RF-007. Registro de secciones
Módulo: Catálogos.
Prioridad: Alta.
Actores: ACT-02.
Descripción: El sistema debe registrar secciones por asignatura y
periodo sin códigos duplicados.
Comportamiento esperado: cada sección deberá relacionarse con una
asignatura y un periodo. El sistema deberá impedir la duplicación del
código de sección dentro del ámbito definido por la especificación:
asignatura y periodo.
RF-008. Registro de componentes de sección
Módulo: Catálogos.
Prioridad: Alta.
Actores: ACT-02.
Descripción: El sistema debe registrar componentes de sección
separados para teoría y práctica, con sus horas requeridas.
Comportamiento esperado: cada sección podrá organizarse en
componentes académicos diferenciados. Las horas requeridas deberán
asociarse al componente correspondiente para permitir asignación y
cálculo posterior.
5.3. M03 -- Demanda académica
RF-009. Registro de demanda académica
Módulo: Demanda.
Prioridad: Alta.
Actores: ACT-02.
Descripción: El sistema debe registrar demanda estimada y/o
documentada por asignatura y sección, incluyendo fecha y fuente de
sustento.
Comportamiento esperado: el operador podrá registrar la demanda
asociada a una asignatura y sección, indicando si es estimada o
documentada y conservando la fecha y referencia de la fuente que la
respalda.
RF-010. Identificación de secciones completas e incompletas
Módulo: Demanda.
Prioridad: Alta.
Actores: ACT-02.
Descripción: El sistema debe mostrar las secciones con horas
definidas y las secciones incompletas antes de asignar docentes.
Comportamiento esperado: antes de iniciar la asignación, el operador
podrá identificar qué secciones cuentan con la información de horas
requerida y cuáles necesitan completar o corregir sus datos.
5.4. M04 -- Disponibilidad y perfiles
RF-011. Registro de disponibilidad docente
Módulo: Disponibilidad.
Prioridad: Alta.
Actores: ACT-02 y ACT-05.
Descripción: El sistema debe registrar franjas de disponibilidad por
docente y periodo, con vigencia y soporte.
Comportamiento esperado: se podrán registrar las franjas horarias
asociadas a un docente y periodo. La información deberá conservar su
vigencia y el soporte correspondiente. La intervención directa del
docente está sujeta a habilitación institucional.
RF-012. Consulta de disponibilidad documentada
Módulo: Disponibilidad.
Prioridad: Alta.
Actores: ACT-02 y ACT-03.
Descripción: El sistema debe permitir consultar disponibilidad
documentada filtrando por docente, periodo, día y hora.
Comportamiento esperado: el operador o revisor podrá consultar las
franjas registradas aplicando los filtros indicados, para apoyar la
planificación y la revisión de asignaciones.
5.5. M04 -- Perfiles y reglas
RF-013. Registro de requisitos de perfil y evidencias
Módulo: Perfiles.
Prioridad: Alta.
Actores: ACT-02.
Descripción: El sistema debe registrar requisitos de perfil de
asignatura y evidencias de cumplimiento por docente.
Comportamiento esperado: se podrán registrar los requisitos
aplicables a una asignatura y asociar evidencias que permitan verificar
el cumplimiento por parte de un docente. La evaluación se realizará
cuando existan requisitos aplicables documentados.
RF-014. Configuración de rangos de horas lectivas
Módulo: Reglas.
Prioridad: Alta.
Actores: ACT-01 y ACT-02.
Descripción: El sistema debe configurar rangos de horas lectivas por
dedicación y periodo, sin valores predeterminados institucionales.
Comportamiento esperado: los usuarios autorizados podrán registrar
rangos aplicables a tipos de dedicación y periodos. El sistema no deberá
asumir topes institucionales que no hayan sido proporcionados y
validados.
5.6. M05 -- Asignación de carga
RF-015. Creación de asignaciones
Módulo: Asignaciones.
Prioridad: Alta.
Actores: ACT-02.
Descripción: El sistema debe crear asignaciones de docente a
componentes de sección para un periodo determinado.
Comportamiento esperado: el operador podrá relacionar un docente con
un componente de sección dentro de una propuesta y periodo válidos.
RF-016. Cálculo automático de horas asignadas
Módulo: Asignaciones.
Prioridad: Alta.
Actores: ACT-02.
Descripción: El sistema debe calcular automáticamente las horas
asignadas por docente, componente y periodo.
Comportamiento esperado: los totales deberán calcularse a partir de
las asignaciones registradas y permitir consultas por docente,
componente y periodo.
RF-017. Detección de solapamientos horarios
Módulo: Asignaciones.
Prioridad: Alta.
Actores: ACT-02.
Descripción: El sistema debe advertir y bloquear solapamientos
horarios de un mismo docente, salvo excepciones autorizadas y
documentadas.
Comportamiento esperado: al registrar o confirmar una asignación, el
sistema deberá verificar si los bloques del docente se superponen. Si
existe un conflicto, deberá emitir una alerta y aplicar el bloqueo,
salvo que exista una excepción autorizada y documentada.
RF-018. Validación de compatibilidad con disponibilidad
Módulo: Asignaciones.
Prioridad: Alta.
Actores: ACT-02.
Descripción: El sistema debe validar la compatibilidad de las
asignaciones con la disponibilidad registrada y señalar incumplimientos.
Comportamiento esperado: el sistema comparará los horarios asignados
con la disponibilidad documentada del docente y señalará las
incompatibilidades encontradas.
RF-019. Validación del perfil docente
Módulo: Asignaciones.
Prioridad: Alta.
Actores: ACT-02.
Descripción: El sistema debe validar el cumplimiento del perfil
docente cuando existan requisitos aplicables y evidencias.
Comportamiento esperado: cuando una asignatura tenga requisitos
documentados, el sistema contrastará dichos requisitos con las
evidencias del docente y comunicará el resultado de la validación.
RF-020. Alertas por exceso o defecto de horas y excepciones
Módulo: Asignaciones.
Prioridad: Alta.
Actores: ACT-02 y ACT-04.
Descripción: El sistema debe alertar sobre excesos o defectos frente
al rango de horas configurable y registrar excepciones justificadas y
autorizadas.
Comportamiento esperado: el sistema comparará las horas asignadas
con el rango aplicable. Cuando exista una desviación, deberá generar una
alerta. Si se autoriza una excepción, se conservarán la justificación y
la autorización correspondiente.
RF-021. Prevención del doble conteo de horas
Módulo: Asignaciones.
Prioridad: Alta.
Actores: ACT-02.
Descripción: El sistema debe evitar la contabilización duplicada de
una misma hora requerida en el cálculo de cobertura.
Comportamiento esperado: el cálculo de cobertura deberá reconocer
cada unidad de demanda una sola vez, evitando que asignaciones
duplicadas produzcan porcentajes o totales superiores a la demanda real.
5.7. M06 -- Propuestas, revisión y aprobación
RF-022. Versionamiento de propuestas
Módulo: Propuestas.
Prioridad: Alta.
Actores: ACT-02.
Descripción: El sistema debe crear versiones de propuesta de carga
por periodo y registrar responsable y fecha.
Comportamiento esperado: cada versión deberá identificarse dentro
del periodo correspondiente y conservar el usuario responsable y la
fecha de creación. Las versiones deberán poder relacionarse para
mantener el historial.
RF-023. Presentación de propuesta a revisión
Módulo: Revisión.
Prioridad: Alta.
Actores: ACT-02.
Descripción: El sistema debe permitir enviar una propuesta a
revisión y bloquear la edición directa de la versión enviada.
Comportamiento esperado: al presentar una versión, el sistema deberá
cambiar su estado y evitar que su contenido sea modificado directamente
durante la revisión.
RF-024. Registro del dictamen de revisión
Módulo: Revisión.
Prioridad: Alta.
Actores: ACT-03.
Descripción: El sistema debe registrar el dictamen de revisión
(conforme u observada), comentarios, fecha y responsable.
Comportamiento esperado: el revisor podrá registrar el resultado de
su evaluación, incluyendo comentarios, identificación del responsable y
fecha del dictamen.
RF-025. Devolución de propuestas observadas
Módulo: Revisión.
Prioridad: Alta.
Actores: ACT-02 y ACT-03.
Descripción: El sistema debe devolver propuestas observadas y
permitir una nueva versión conservando el historial.
Comportamiento esperado: cuando una propuesta sea observada, el
operador podrá preparar una nueva versión para corregirla. La versión
anterior y sus observaciones deberán permanecer disponibles.
RF-026. Aprobación o rechazo de propuestas
Módulo: Aprobación.
Prioridad: Alta.
Actores: ACT-04.
Descripción: El sistema debe permitir aprobar o rechazar únicamente
propuestas con revisión previa documentada.
Comportamiento esperado: la autoridad aprobadora podrá adoptar una
decisión sobre una versión que cuente con una revisión previa
registrada. La decisión deberá conservarse como parte del historial de
la propuesta.
5.8. M07 -- Cobertura y reportes
RF-027. Consulta de cobertura
Módulo: Reportes.
Prioridad: Alta.
Actores: ACT-02, ACT-03 y ACT-04.
Descripción: El sistema debe mostrar cobertura por secciones
completas y por horas efectivamente cubiertas.
Comportamiento esperado: los usuarios autorizados podrán consultar
el estado de cobertura de las secciones y las horas requeridas que
cuentan con asignación efectiva, sin doble conteo.
RF-028. Reportes de carga, disponibilidad y alertas
Módulo: Reportes.
Prioridad: Alta.
Actores: ACT-02, ACT-03 y ACT-04.
Descripción: El sistema debe mostrar carga por docente,
disponibilidad, alertas y asignaturas sin cobertura.
Comportamiento esperado: el sistema presentará información
consolidada para consultar la distribución de horas, la disponibilidad
registrada, las alertas generadas y las asignaturas que todavía no
cuentan con cobertura suficiente.
5.9. M07 -- Exportación, auditoría y evaluación
RF-029. Exportación de propuestas e indicadores
Módulo: Reportes.
Prioridad: Media.
Actores: ACT-02, ACT-03 y ACT-04.
Descripción: El sistema debe exportar propuestas e indicadores en
formatos CSV y PDF.
Condición: la exportación en CSV y PDF está marcada como
[PROPUESTA] en la especificación fuente.
RF-030. Registro de auditoría
Módulo: Auditoría.
Prioridad: Alta.
Actores: ACT-01 y ACT-06.
Descripción: El sistema debe registrar usuario, fecha, operación y
referencia en altas, cambios, revisiones y aprobación.
Comportamiento esperado: las operaciones relevantes deberán generar
registros que permitan identificar quién realizó la acción, cuándo
ocurrió, qué operación se ejecutó y a qué entidad o registro se refiere.
RF-031. Conservación de datos observables para indicadores
Módulo: Evaluación.
Prioridad: Alta.
Actores: ACT-02 y ACT-06.
Descripción: El sistema debe conservar datos observables para los
indicadores definidos en la matriz de operacionalización, sin mezclar
resultados pretest con postest.
Comportamiento esperado: la información necesaria para evaluar los
indicadores deberá mantenerse identificable por momento de medición,
preservando la separación entre pretest y postest.
RF-032. Exportación de evidencias y conteos de indicadores
Módulo: Evaluación.
Prioridad: Alta.
Actores: ACT-02 y ACT-06.
Descripción: El sistema debe permitir exportar evidencia de
indicadores y conteos, identificando como no aplicables los
denominadores iguales a cero.
Comportamiento esperado: los resultados exportados deberán incluir
los conteos que sustentan los indicadores. Cuando el denominador sea
cero, deberá identificarse como no aplicable y no presentarse como un
porcentaje igual a cero.
6. Resumen de prioridades
Prioridad     Cantidad Requerimientos
---
Alta                31 RF-001 a RF-028 y RF-030 a RF-032
Media                1 RF-029
Total       32 RF-001 a RF-032
7. Trazabilidad por módulo
Módulo                                      Requerimientos
---
M01 -- Acceso y roles                       RF-001 a RF-003
M02 -- Catálogos académicos                 RF-004 a RF-008
M03 -- Demanda académica                    RF-009 y RF-010
M04 -- Disponibilidad y perfiles            RF-011 a RF-014
M05 -- Asignación de carga                  RF-015 a RF-021
M06 -- Revisión y aprobación                RF-022 a RF-026
M07 -- Cobertura, reportes y trazabilidad   RF-027 a RF-032
8. Exclusiones funcionales del MVP
La especificación fuente indica que no forman parte del MVP:
Matrícula de estudiantes.
Pagos.
Asistencia.
Registro de notas.
Aula virtual.
Asignación automática óptima mediante algoritmos de investigación de
operaciones.
Gestión integral de aulas.
Integración con ERP universitario.
Firma digital certificada.
La asignación contemplada es manual o asistida, con validaciones
automáticas y reportes. No se promete generación automática de horarios.
9. Dependencias y aspectos por validar
Antes de implementar algunos requerimientos será necesario que la
institución confirme:
Calendario académico y duración de los bloques.
Definición oficial de hora lectiva.
Política de topes por régimen de dedicación.
Equivalencias de horas teóricas y prácticas.
Responsables autorizados para revisar y aprobar.
Formato oficial de carga y reportes.
Fuentes permitidas para obtener datos institucionales.
Si el docente podrá registrar o confirmar su disponibilidad.
Requisitos de perfil docente y evidencias aceptadas.
Qué constituye una sección completamente cubierta.
No se deberán inventar valores normativos ni reglas académicas para
completar estos puntos.
10. Relación con pruebas y aceptación
Los requerimientos deberán convertirse en casos de prueba verificables.
La especificación fuente establece doce criterios de aceptación (CA-01 a
CA-12), que deberán utilizarse para validar el comportamiento del MVP.
La trazabilidad recomendada es:
`Requerimiento funcional → Caso de uso → Regla de negocio → Implementación → Caso de prueba → Evidencia`
No se considerará cumplido un requerimiento únicamente porque exista una
pantalla relacionada. Debe comprobarse el comportamiento funcional
correspondiente.
11. Referencia de origen
Documento fuente: Requerimientos_Kely_Sedano.docx, sección 3,
"Requerimientos funcionales", páginas 2 a 5 del documento.
Los códigos, prioridades, actores y alcance de los requerimientos se
conservan de la especificación fuente. Las descripciones de
comportamiento se desarrollan para facilitar su interpretación, sin
introducir funcionalidades adicionales como requisitos aprobados.
Nombre sugerido del archivo: `REQUERIMIENTOS_FUNCIONALES_UPLA.md`.