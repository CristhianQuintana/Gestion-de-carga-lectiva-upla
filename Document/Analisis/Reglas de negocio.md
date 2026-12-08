Informe de reglas de negocio
Sistema web de gestión de carga lectiva docente
Facultad de Medicina Humana -- Universidad Peruana Los Andes (UPLA)
Versión: 1.0  
Estado: Documento de análisis funcional para validación
institucional  
Fuente principal: Especificación técnica del MVP -- Sistema web de
gestión de carga lectiva docente, elaborada a partir del proyecto de
investigación de Kely Sedano Trillo.
---
1. Propósito
Este documento identifica, organiza y explica las reglas de negocio que
deberá respetar el Sistema Web de Gestión de Carga Lectiva Docente de la
Facultad de Medicina Humana de la UPLA.
Las reglas de negocio establecen las condiciones que determinan cómo se
registra la información académica, cómo se asignan las horas lectivas,
qué validaciones deben realizarse, cómo se calcula la cobertura y bajo
qué condiciones una propuesta puede revisarse y aprobarse.
Su propósito es servir como referencia funcional para:
Diseñar la lógica de negocio del backend.
Definir validaciones y restricciones de datos.
Establecer los estados y transiciones de las propuestas.
Diseñar los casos de prueba.
Evitar interpretaciones diferentes de una misma regla entre módulos.
Identificar las decisiones que requieren aprobación institucional.
Este informe conserva las reglas expresadas en la especificación fuente.
Las explicaciones operativas y recomendaciones de implementación se
identifican como tales y no deben interpretarse como normas
institucionales aprobadas.
2. Principios generales del negocio
El sistema deberá operar conforme a los siguientes principios derivados
de la especificación:
Validez de la información: toda asignación debe estar vinculada
a registros académicos válidos.
Separación de componentes: las horas de teoría y práctica deben
identificarse por separado.
Consistencia de cálculos: las horas requeridas, asignadas y
cubiertas deben calcularse con definiciones únicas.
Disponibilidad documentada: la ausencia de información no
equivale a disponibilidad.
Reglas sustentadas: los perfiles, límites y excepciones deben
contar con fuentes o evidencias cuando corresponda.
Prevención de duplicidades: una misma hora requerida no debe
contabilizarse más de una vez.
Separación de responsabilidades: operación, revisión y
aprobación corresponden a atribuciones diferenciadas.
Conservación del historial: las versiones enviadas y aprobadas
deben preservar la evidencia de sus estados y decisiones.
Trazabilidad: las operaciones críticas deben asociarse a un
usuario y una marca temporal.
Evaluación honesta: los indicadores con denominador cero deben
presentarse como no aplicables, no como cero por defecto.
3. Catálogo de reglas de negocio
La especificación fuente identifica doce reglas de negocio, codificadas
como RN-01 a RN-12. Se presentan primero con su formulación y luego con
su interpretación operativa.
RN-01. Validez de los elementos de una asignación
Regla fuente: No hay asignación sin periodo, sección, componente y
docente válidos.
Interpretación operativa: antes de registrar una asignación, el
sistema deberá comprobar que existen y son válidos los cuatro elementos
relacionados:
Periodo académico.
Sección.
Componente de la sección.
Docente.
No deberá permitirse una asignación huérfana, asociada a un registro
inexistente o que no corresponda al contexto académico seleccionado.
Validaciones relacionadas:
El periodo debe existir.
La sección debe existir y estar relacionada con el periodo y la
asignatura correspondientes.
El componente debe pertenecer a la sección seleccionada.
El docente debe existir y cumplir las condiciones de estado que
defina la institución.
Resultado esperado: la asignación se registra únicamente cuando sus
relaciones son válidas.
Requerimientos relacionados: RF-006, RF-007, RF-008 y RF-015.
RN-02. Separación de horas teóricas y prácticas
Regla fuente: La oferta debe diferenciar horas teóricas y prácticas.
Interpretación operativa: el sistema deberá conservar la naturaleza
del componente académico. Las horas de teoría no deberán mezclarse con
las horas de práctica en los registros ni en los reportes.
Validaciones relacionadas:
Cada componente debe identificar su tipo.
Los tipos contemplados por la especificación son `TEORIA` y
`PRACTICA`.
Los cálculos deberán poder obtener subtotales por tipo y totales
generales.
Los reportes deberán permitir distinguir ambos componentes.
Resultado esperado: la carga lectiva puede analizarse por componente
teórico, práctico y total.
Requerimientos relacionados: RF-005, RF-008, RF-016 y RF-028.
RN-03. Valores no negativos y límite de cobertura
Regla fuente: Horas requeridas y asignadas son no negativas; la
cobertura se limita a horas efectivamente requeridas.
Interpretación operativa: las horas requeridas y las horas asignadas
no podrán tener valores negativos. La cobertura reconocida no podrá
superar la demanda real.
Validaciones relacionadas:
Rechazar horas requeridas negativas.
Rechazar horas asignadas negativas.
Calcular la cobertura considerando las horas efectivamente
requeridas.
Evitar que asignaciones duplicadas aumenten artificialmente las
horas cubiertas.
Resultado esperado: los totales y porcentajes de cobertura
representan la demanda real y no pueden incrementarse mediante registros
duplicados.
Requerimientos relacionados: RF-016, RF-021 y RF-027.
RN-04. No duplicar componentes o bloques en una propuesta vigente
Regla fuente: No se permite duplicar el mismo componente/bloque de
sección en una propuesta vigente.
Interpretación operativa: una misma unidad requerida de una sección
no debe incorporarse dos veces en la misma propuesta vigente.
La especificación también propone restricciones de unicidad para evitar
duplicados exactos en asignaciones. Sin embargo, la restricción técnica
definitiva deberá considerar que un componente puede admitir múltiples
docentes, según las reglas de cobertura que valide la institución.
Validaciones relacionadas:
Identificar el componente y, cuando corresponda, el bloque
requerido.
Comprobar si esa unidad ya está registrada en la propuesta.
Impedir duplicidades que representen una doble cobertura de la misma
necesidad.
No confundir una asignación legítima compartida entre docentes con
una duplicación del mismo bloque requerido.
Resultado esperado: la propuesta no contiene duplicidades que
alteren las horas o la cobertura.
Requerimientos relacionados: RF-015, RF-021 y RF-022.
RN-05. Incompatibilidad con la disponibilidad y autorización de excepciones
Regla fuente: Una asignación incompatible con disponibilidad queda
marcada o bloqueada según configuración validada; la excepción exige
soporte y autorizador.
Interpretación operativa: el sistema deberá comparar los bloques
horarios de la asignación con la disponibilidad documentada del docente.
Si la asignación no es compatible, deberá marcarse como incompatible o
bloquearse, según la política que apruebe la institución.
La excepción no debe eliminar el registro del conflicto. Debe conservar
la justificación y la autorización correspondiente.
Validaciones relacionadas:
Consultar la disponibilidad del docente para el periodo.
Comparar día y hora de la asignación con las franjas registradas.
Identificar intervalos que no estén cubiertos por la disponibilidad.
Aplicar la política institucional de advertencia o bloqueo.
Exigir soporte y autorizador cuando se registre una excepción.
Resultado esperado: ninguna incompatibilidad queda tratada como
válida sin la configuración o autorización que corresponda.
Requerimientos relacionados: RF-011, RF-012, RF-018 y RF-020.
RN-06. Evaluación del perfil solo cuando existan requisitos documentados
Regla fuente: El cumplimiento del perfil se evalúa solo si hay
requisitos institucionalmente documentados.
Interpretación operativa: el sistema no deberá inventar requisitos
de perfil ni evaluar a un docente frente a condiciones que no hayan sido
definidas y sustentadas por la institución.
Cuando una asignatura tenga requisitos documentados, el sistema podrá
contrastarlos con las evidencias del docente.
Validaciones relacionadas:
Verificar si la asignatura tiene requisitos aplicables.
Consultar las evidencias registradas para el docente.
Identificar requisitos cumplidos, no cumplidos o pendientes de
evidencia.
Evitar emitir una conclusión de conformidad cuando no exista un
requisito aplicable.
Resultado esperado: la validación del perfil se ejecuta únicamente
sobre criterios institucionales documentados.
Requerimientos relacionados: RF-013 y RF-019.
RN-07. Los rangos de carga requieren fuente y vigencia
Regla fuente: Rangos por tipo de dedicación requieren fuente y
vigencia; sin rango no se etiqueta "conforme".
Interpretación operativa: los límites mínimos y máximos de horas
lectivas deberán configurarse por tipo de dedicación y periodo, con
referencia a la fuente que los respalda.
Si no existe un rango aplicable, el sistema no deberá afirmar que el
docente cumple o incumple el límite.
Validaciones relacionadas:
Verificar que el rango tenga dedicación definida.
Verificar el periodo o vigencia correspondiente.
Comprobar que exista una fuente normativa o documental.
Validar que el mínimo no sea mayor que el máximo.
Comparar la carga del docente con el rango vigente.
Distinguir entre conforme, por debajo, por encima y sin rango
aplicable, según la política de presentación que se apruebe.
Resultado esperado: las alertas de carga se basan en parámetros
documentados y vigentes.
Requerimientos relacionados: RF-014 y RF-020.
RN-08. Revisión identificable y fechada antes de la aprobación
Regla fuente: La propuesta debe tener revisión identificable y
fechada antes de aprobación.
Interpretación operativa: la autoridad aprobadora solo podrá decidir
sobre una propuesta que cuente con una revisión previa registrada.
El registro de revisión debe permitir identificar al responsable, el
dictamen y la fecha.
Validaciones relacionadas:
La propuesta debe encontrarse en el estado que habilite la
aprobación.
Debe existir un registro de revisión.
La revisión debe identificar al revisor.
Debe existir una fecha de revisión.
El dictamen debe ser compatible con la aprobación.
Resultado esperado: no se puede aprobar una propuesta sin evidencia
previa de revisión.
Requerimientos relacionados: RF-024 y RF-026.
RN-09. Las versiones enviadas no se sobrescriben
Regla fuente: Una versión enviada no se sobrescribe; un ajuste
origina nueva versión o reapertura controlada.
Interpretación operativa: una vez que una propuesta se presenta a
revisión, el contenido de esa versión debe conservarse. Las correcciones
no deberán modificar silenciosamente la versión enviada.
Si la propuesta recibe observaciones, se deberá generar una nueva
versión o utilizar un procedimiento de reapertura controlada que haya
sido aprobado.
Validaciones relacionadas:
Bloquear la edición directa de la versión enviada.
Conservar el contenido presentado.
Relacionar la nueva versión con su versión anterior.
Conservar el historial de observaciones y decisiones.
Identificar al usuario y la fecha de creación de cada versión.
Resultado esperado: es posible reconstruir qué información fue
presentada en cada etapa.
Requerimientos relacionados: RF-022, RF-023 y RF-025.
RN-10. Inmutabilidad de las propuestas aprobadas
Regla fuente: Una propuesta aprobada queda inmutable, salvo
procedimiento formal de rectificación.
Interpretación operativa: una propuesta aprobada no deberá
modificarse mediante las operaciones ordinarias del sistema.
Si se requiere una corrección posterior, deberá existir un procedimiento
formal autorizado que conserve la versión aprobada y registre la
rectificación.
Validaciones relacionadas:
Bloquear operaciones ordinarias de edición sobre propuestas
aprobadas.
Conservar la decisión de aprobación.
Identificar al responsable de cualquier rectificación autorizada.
Registrar motivo, fecha y referencia de la rectificación.
Evitar que un cambio posterior altere los reportes históricos de la
versión aprobada.
Resultado esperado: la aprobación representa una versión
identificable y preservada.
Requerimientos relacionados: RF-026 y RF-030.
RN-11. Denominador cero se muestra como N/A
Regla fuente: Denominador cero se muestra N/A, nunca 0% por defecto.
Interpretación operativa: cuando un indicador se calcule sobre un
conjunto sin elementos evaluables, el sistema deberá mostrar que no
aplica.
No deberá presentar 0 %, porque ese resultado podría interpretarse como
incumplimiento cuando en realidad no existen datos para realizar el
cálculo.
Validaciones relacionadas:
Comprobar el denominador antes de calcular el porcentaje.
Si el denominador es cero, no ejecutar una división.
Mostrar `N/A`.
Informar el motivo de la no aplicabilidad cuando corresponda.
Conservar los conteos utilizados para el indicador.
Resultado esperado: los indicadores no presentan porcentajes
engañosos.
Requerimientos relacionados: RF-031 y RF-032.
RN-12. Código estable para comparar pretest y postest
Regla fuente: Un mismo expediente del pretest y postest mantiene
código estable para comparación.
Interpretación operativa: los registros que representan el mismo
expediente en las dos mediciones deberán conservar un identificador
estable que permita relacionarlos.
El sistema deberá evitar que la medición posterior se interprete como un
expediente diferente por un cambio accidental de código.
Validaciones relacionadas:
Mantener el código de identificación del expediente.
Registrar el momento de medición.
Separar los datos de pretest y postest.
Permitir exportar los datos y evidencias de cada medición.
No mezclar resultados de ambos momentos.
Resultado esperado: los datos pueden compararse de forma pareada y
trazable.
Requerimientos relacionados: RF-031 y RF-032.
4. Reglas operativas complementarias derivadas de los requerimientos
Además de las doce reglas explícitas, la especificación contiene
condiciones en los requerimientos funcionales, casos de uso y criterios
de aceptación. Se documentan separadamente para no confundirlas con el
catálogo RN-01 a RN-12.
RO-01. Unicidad de secciones por asignatura y periodo
No se admitirán dos secciones con el mismo código dentro de la misma
asignatura y periodo.
Fuente: RF-007, diccionario de datos y CA-01.
RO-02. Los intervalos horarios deben ser válidos
La hora de fin de un bloque deberá ser posterior a la hora de inicio.
Fuente: restricción adicional del modelo lógico.
RO-03. Las disponibilidades deben validarse
Los intervalos de disponibilidad inválidos o superpuestos deberán
generar advertencias o solicitar corrección, según el comportamiento que
se defina.
Fuente: CU-05.
RO-04. La ausencia de disponibilidad se interpreta como no documentada
Cuando no existan registros de disponibilidad, el sistema deberá
informar que la disponibilidad no está documentada, no que el docente
está disponible.
Fuente: CU-06.
RO-05. Los errores críticos impiden presentar una propuesta
La presentación de una propuesta deberá bloquearse cuando existan
errores críticos definidos por las reglas aprobadas.
Fuente: CU-09.
La clasificación de qué constituye un error crítico deberá documentarse
antes de implementarse.
RO-06. Una propuesta observada requiere una nueva versión
Cuando una propuesta sea observada, deberá conservarse el historial y
generarse una nueva versión para realizar las correcciones.
Fuente: RN-09, RF-025 y CA-09.
RO-07. Solo una propuesta revisada puede aprobarse
La autoridad aprobadora no podrá aprobar una propuesta que no tenga
revisión previa documentada y un dictamen que habilite la aprobación.
Fuente: RF-026, RN-08 y CA-08.
RO-08. El operador no puede aprobar y el auditor no puede editar
Los permisos deberán impedir que el operador realice la aprobación y que
el auditor modifique la información.
Fuente: CA-10.
RO-09. Los reportes deben corresponder a la versión consultada
Los reportes de horas y cuadros deberán coincidir con los datos de la
propuesta congelada que se está consultando.
Fuente: CA-12.
RO-10. Las excepciones requieren justificación y autorización
Toda excepción deberá conservar su motivo y la identificación del
responsable que la autorizó.
Fuente: RN-05, RF-020 y modelo lógico de excepciones.
5. Reglas para los cálculos de horas y cobertura
La especificación establece que las horas requeridas y asignadas deben
ser no negativas, que la cobertura no puede superar las horas requeridas
y que no debe existir doble conteo. Sin embargo, no define completamente
el algoritmo de cálculo para todos los escenarios.
Por ello, esta sección distingue lo establecido de las decisiones que
aún deben validarse.
5.1. Datos mínimos para el cálculo
El sistema debe disponer de:
Periodo académico.
Sección.
Componente.
Tipo de componente: teoría o práctica.
Horas requeridas.
Asignaciones relacionadas.
Horas asignadas.
Bloques requeridos y asignados, cuando la unidad de cobertura sea un
bloque.
5.2. Principio de cobertura
La cobertura reconocida debe limitarse a la necesidad académica
efectivamente requerida.
Ejemplo ilustrativo:
Una sección requiere 4 horas prácticas. Si se registran asignaciones que
representan 5 horas para esa misma necesidad, el sistema no deberá
reportar 125 % de cobertura. Deberá detectar la duplicidad o el exceso y
aplicar la regla de cobertura aprobada.
5.3. Decisiones pendientes sobre el algoritmo
La institución y el equipo de desarrollo deberán definir:
Si la cobertura se calcula por horas, por bloques o por ambos.
Cómo se identifica de forma única una hora o bloque requerido.
Cómo se distribuyen las horas cuando un componente tiene varios
docentes.
Cómo se tratan las asignaciones parciales.
Cómo se consideran cambios de demanda posteriores a una asignación.
Cómo se reflejan las excepciones en el cálculo.
Si la cobertura se calcula sobre asignaciones activas de una versión
específica.
No se debe implementar una fórmula definitiva hasta resolver estas
decisiones.
6. Reglas del flujo de propuestas
6.1. Estados
La especificación propone los siguientes estados:
---
Estado                  Significado             Acción principal
---
BORRADOR                La propuesta está en    El operador prepara o
elaboración.            corrige la propuesta.
EN_REVISION             La propuesta fue        El revisor evalúa la
presentada.             versión.
OBSERVADA               La revisión identificó  Se prepara una nueva
observaciones.          versión.
REVISADA                La revisión fue         La autoridad puede
conforme.               decidir.
APROBADA                La autoridad aprobó.    Se conserva la versión
aprobada.
RECHAZADA               La autoridad rechazó.   Se conserva la decisión
y su motivo.
6.2. Transiciones propuestas
---
Estado actual           Estado siguiente        Condición
---
BORRADOR                EN_REVISION             Presentación válida y
sin errores críticos.
EN_REVISION             OBSERVADA               El revisor registra
observaciones.
EN_REVISION             REVISADA                El revisor emite
dictamen conforme.
OBSERVADA               Nueva versión BORRADOR  Se crea una versión
diferenciada.
REVISADA                APROBADA                La autoridad competente
aprueba.
REVISADA                RECHAZADA               La autoridad competente
rechaza.
Esta tabla explica el flujo propuesto en la especificación. Los nombres
definitivos, las transiciones permitidas y las atribuciones deberán
validarse con el procedimiento institucional.
6.3. Condiciones de inmutabilidad
Una versión enviada no se edita directamente.
Una versión observada se conserva.
Una nueva versión mantiene referencia a la anterior.
Una propuesta aprobada no se modifica mediante operaciones
ordinarias.
Las decisiones de revisión y aprobación conservan usuario, fecha y
comentarios o motivo.
7. Matriz de aplicación de reglas por módulo
---
Módulo                              Reglas principales
---
M01. Acceso y roles                 Separación de responsabilidades;
autorización por operación;
auditoría.
M02. Catálogos académicos           RN-01; RO-01; integridad de
relaciones y códigos.
M03. Demanda académica              RN-02; RN-03; sustento de demanda.
M04. Disponibilidad y perfiles      RN-05; RN-06; RN-07; RO-03; RO-04.
M05. Asignación de carga            RN-01 a RN-07; cálculo y cobertura.
M06. Revisión y aprobación          RN-08; RN-09; RN-10; RO-05 a RO-08.
M07. Reportes y trazabilidad        RN-03; RN-11; RN-12; RO-09;
auditoría.
8. Responsabilidades de ejecución de las reglas
Las reglas deberán ejecutarse en el backend y, cuando corresponda,
reforzarse con restricciones de base de datos.
---
Tipo de regla           Lugar principal de      Ejemplo
aplicación
---
Validación de entrada   Backend                 Horas no negativas.
Integridad referencial  Base de datos y backend Asignación vinculada a
docente y componente
existentes.
Unicidad                Base de datos y backend Código de sección único
dentro de su ámbito.
Cálculo de negocio      Servicio de             Total de horas y
dominio/backend         cobertura.
Control de estados      Servicio de             No aprobar sin revisión
propuestas/backend      previa.
Autorización            Backend                 Operador no puede
aprobar.
Inmutabilidad           Backend y controles de  No editar una propuesta
persistencia            aprobada.
Trazabilidad            Backend y base de datos Registrar usuario,
acción y fecha.
Presentación            Frontend                Mostrar alertas y N/A.
La interfaz podrá anticipar validaciones para mejorar la experiencia,
pero el backend deberá repetir y hacer cumplir las reglas. No se
confiará en valores enviados por el navegador.
9. Casos de prueba derivados de las reglas
Los siguientes escenarios constituyen una base para el plan de pruebas.
Los resultados deberán registrarse cuando se ejecuten.
---
ID                Regla             Escenario         Resultado
esperado
---
PB-01             RN-01             Crear una         El sistema
asignación con    rechaza la
docente           operación.
inexistente.
PB-02             RN-01             Crear una         El sistema
asignación con    rechaza la
componente de     operación.
otra sección.
PB-03             RN-02             Registrar teoría  Los componentes y
y práctica en una sus horas se
misma sección.    conservan
separados.
PB-04             RN-03             Registrar horas   El sistema
requeridas        rechaza el valor.
negativas.
PB-05             RN-03             Registrar horas   El sistema
asignadas         rechaza el valor.
negativas.
PB-06             RN-03 / RN-04     Repetir una misma El sistema impide
unidad requerida. el doble conteo.
PB-07             RN-05             Asignar un bloque Se marca o
fuera de          bloquea según la
disponibilidad.   política
aprobada.
PB-08             RN-05             Registrar         El sistema no
excepción sin     acepta la
autorizador.      excepción.
PB-09             RN-06             Asignar docente a No se inventa una
asignatura sin    evaluación de
requisitos de     perfil.
perfil  
documentados.
PB-10             RN-06             Asignar docente   Se informa el
sin evidencia de  incumplimiento o
un requisito      estado pendiente
aplicable.        según la regla
definida.
PB-11             RN-07             Evaluar docente   No se etiqueta
sin rango         como conforme.
vigente.
PB-12             RN-07             Configurar mínimo El sistema
mayor que máximo. rechaza la
configuración.
PB-13             RN-08             Aprobar propuesta La operación se
sin revisión.     bloquea.
PB-14             RN-09             Editar            La operación se
directamente una  bloquea.
versión enviada.
PB-15             RN-09             Crear nueva       Se conserva la
versión de una    anterior y se
propuesta         relaciona la
observada.        nueva.
PB-16             RN-10             Editar una        La operación
propuesta         ordinaria se
aprobada.         bloquea.
PB-17             RN-11             Calcular          Se muestra N/A y
indicador con     no 0 %.
denominador cero.
PB-18             RN-12             Comparar pretest  Se conserva el
y postest de un   mismo código de
expediente.       identificación.
PB-19             RO-01             Registrar código  El sistema
de sección        rechaza el
repetido en la    duplicado.
misma asignatura  
y periodo.
PB-20             RO-04             Consultar         Se muestra "no
disponibilidad    documentada".
sin registros.
PB-21             RO-08             Operador intenta  Acceso denegado.
aprobar.
PB-22             RO-08             Auditor intenta   Acceso denegado.
editar.
PB-23             RO-09             Consultar reporte Los valores
de propuesta      coinciden con esa
congelada.        versión.
Estos casos son escenarios propuestos a partir de las reglas y criterios
de aceptación; no representan pruebas ya ejecutadas.
10. Decisiones institucionales pendientes
Las siguientes decisiones son indispensables para implementar las reglas
sin inventar políticas académicas.
---
ID                      Decisión pendiente      Información requerida
---
DPI-01                  Unidad de hora lectiva  Duración oficial de una
hora lectiva y forma de
contabilización.
DPI-02                  Topes por dedicación    Mínimos, máximos,
fuente normativa y
vigencia.
DPI-03                  Excepciones             Autoridades
habilitadas, motivos
admitidos y evidencia
exigida.
DPI-04                  Disponibilidad          Si es obligatoria,
quién la registra y qué
efecto tiene una
incompatibilidad.
DPI-05                  Perfil docente          Requisitos por
asignatura y evidencias
aceptadas.
DPI-06                  Unidad de asignación    Si se asigna por
componente, grupo,
bloque o sesión.
DPI-07                  Cobertura               Fórmula institucional y
tratamiento de
asignaciones parciales
o compartidas.
DPI-08                  Revisión y aprobación   Responsables,
atribuciones, estados y
constancia formal.
DPI-09                  Rectificación           Procedimiento para
corregir una propuesta
aprobada.
DPI-10                  Evaluación              Identificación de
expedientes, cortes
temporales y fuentes
del pretest/postest.
11. Criterios de implementación
Para mantener una implementación coherente, se establecen las siguientes
recomendaciones técnicas:
Mantener una única implementación de cada regla en el backend.
Evitar duplicar fórmulas en controladores, componentes de interfaz y
reportes.
Ejecutar operaciones relacionadas con asignaciones mediante
transacciones.
Reforzar la integridad con restricciones de base de datos cuando sea
posible.
Registrar las excepciones como datos explícitos, no como simples
comentarios.
Implementar las transiciones de propuestas como operaciones
controladas.
Conservar la versión exacta que fue enviada y aprobada.
Registrar los cambios críticos en auditoría.
Diseñar pruebas para escenarios válidos, inválidos y límite.
No activar reglas institucionales cuyos parámetros o fuentes estén
pendientes de aprobación.
12. Conclusión
Las reglas de negocio constituyen el núcleo de control del Sistema Web
de Gestión de Carga Lectiva Docente. Su función es garantizar que las
asignaciones se realicen sobre información válida, que las horas se
calculen de forma consistente, que la cobertura no se distorsione por
duplicidades y que las propuestas sigan un proceso verificable de
revisión y aprobación.
Las doce reglas RN-01 a RN-12 proceden del catálogo de reglas de la
especificación fuente. Las reglas operativas complementarias se han
separado para mantener la trazabilidad de su origen. Las decisiones
sobre horas lectivas, límites, disponibilidad, perfiles, cobertura y
autorizaciones todavía requieren validación institucional.
Por tanto, este informe debe utilizarse como base para construir el
documento técnico de reglas de negocio y el conjunto de pruebas del
sistema. Ningún parámetro académico pendiente deberá incorporarse como
una regla fija sin su correspondiente aprobación y fuente documental.
---
Anexo A. Referencia de origen
Documento fuente: Requerimientos_Kely_Sedano.docx, "Especificación
técnica del MVP -- Sistema web de gestión de carga lectiva docente |
Facultad de Medicina Humana -- UPLA".
Secciones de referencia:
Sección 3: Requerimientos funcionales.
Sección 4: Requerimientos no funcionales.
Sección 5: Reglas de negocio y estados.
Sección 6: Catálogo y fichas de casos de uso.
Sección 7: Diccionario de datos lógico propuesto.
Sección 8: Indicadores que debe soportar el MVP.
Sección 9: Criterios de aceptación.
Sección 10: Navegación y arquitectura propuesta.
Sección 13.1: Aspectos que requieren aprobación institucional.
Nombre sugerido del archivo: `REGLAS_DE_NEGOCIO_UPLA.md`.