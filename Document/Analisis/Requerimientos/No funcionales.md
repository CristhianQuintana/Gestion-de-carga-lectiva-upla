Informe de requerimientos no funcionales
Sistema web de gestión de carga lectiva docente
Facultad de Medicina Humana -- Universidad Peruana Los Andes (UPLA)
Código del documento: RNF-UPLA-001  
Versión: 1.0  
Estado: Especificación no funcional basada en el documento fuente  
Fuente: Especificación técnica del MVP -- Sistema web de gestión de
carga lectiva docente, basada en el proyecto de investigación de Kely
Sedano Trillo.
---
1. Propósito
Este documento presenta los requerimientos no funcionales del MVP del
Sistema Web de Gestión de Carga Lectiva Docente de la Facultad de
Medicina Humana de la UPLA.
Los requerimientos no funcionales describen las condiciones de calidad,
seguridad, operación y mantenimiento que deberá satisfacer el sistema. A
diferencia de los requerimientos funcionales, no se centran en una
operación académica específica, sino en las características que deben
acompañar al conjunto de funcionalidades.
La especificación fuente contiene quince requerimientos no funcionales,
identificados desde RNF-001 hasta RNF-015. Este informe conserva sus
códigos, atributos, especificaciones y mecanismos de verificación,
explicando su alcance para orientar el diseño, implementación y
aseguramiento de calidad.
2. Contexto de calidad del producto
El sistema administrará información académica, disponibilidad docente,
asignaciones, propuestas y decisiones institucionales. Por ello, su
calidad no depende únicamente de que las operaciones funcionen: también
debe proteger los datos, controlar los accesos, preservar la integridad,
producir cálculos consistentes y permitir la consulta de información
confiable.
Los requerimientos de este documento deberán considerarse durante todas
las etapas del desarrollo. No deben dejarse exclusivamente para una
revisión final.
3. Catálogo de requerimientos no funcionales
RNF-001. Seguridad de las comunicaciones y credenciales
Atributo: Seguridad.
Verificación definida en la fuente: prueba de conexión segura y
verificación del almacenamiento de contraseñas.
Especificación: HTTPS es obligatorio en el despliegue. Las
credenciales deben protegerse mediante un hash robusto y sal.
Descripción: la comunicación entre el navegador y el sistema
desplegado deberá realizarse mediante HTTPS. Las contraseñas no deberán
almacenarse en texto plano; deberán protegerse utilizando un mecanismo
de hash de contraseñas robusto con sal.
Evidencia de cumplimiento: - Comprobación de que el despliegue
utiliza HTTPS. - Inspección del mecanismo de almacenamiento de
contraseñas. - Verificación de que no se conservan contraseñas en texto
plano.
RNF-002. Denegación por defecto y autorización en servidor
Atributo: Acceso.
Verificación definida en la fuente: pruebas de acceso cruzado
entre roles.
Especificación: el sistema debe aplicar denegación por defecto y
verificar los permisos en el servidor para cada operación.
Descripción: ninguna operación protegida deberá permitirse por el
solo hecho de que una opción esté visible en la interfaz. El servidor
deberá comprobar que el usuario tiene autorización para ejecutar la
acción solicitada.
Evidencia de cumplimiento: - Pruebas de acceso cruzado entre
roles. - Verificación de que un usuario sin permiso no puede ejecutar
directamente una operación protegida. - Comprobación de que las rutas y
acciones protegidas aplican autorización.
RNF-003. Expiración de sesiones por inactividad
Atributo: Sesiones.
Verificación definida en la fuente: una sesión caducada no
accede a acciones protegidas.
Especificación: las sesiones deben expirar por inactividad de forma
configurable. La especificación marca como propuesta un valor de 30
minutos.
Descripción: el sistema deberá contar con un mecanismo de expiración
por inactividad. El tiempo concreto deberá poder configurarse y
validarse con la política institucional.
Condición importante: los 30 minutos son un valor propuesto en el
documento fuente, no una política institucional confirmada.
Evidencia de cumplimiento: - Configuración del tiempo de
inactividad. - Prueba de expiración de una sesión. - Verificación de que
una sesión caducada no puede ejecutar acciones protegidas.
RNF-004. Integridad de la información
Atributo: Integridad.
Verificación definida en la fuente: intentos de duplicado o
inconsistencia rechazados.
Especificación: la base de datos debe utilizar claves foráneas,
unicidad de códigos y transacciones al guardar asignaciones.
Descripción: el sistema deberá preservar las relaciones entre los
datos académicos y evitar registros duplicados o incompletos. Las
operaciones que involucren varias escrituras relacionadas deberán
ejecutarse de manera transaccional para impedir estados parciales.
Evidencia de cumplimiento: - Pruebas de claves foráneas. - Pruebas
de restricciones de unicidad. - Intentos controlados de duplicidad e
inconsistencia. - Verificación de rollback cuando una operación
transaccional falla.
RNF-005. Rendimiento de consultas habituales
Atributo: Rendimiento.
Verificación definida en la fuente: al menos el 95 % de las
consultas cumplen bajo un entorno de prueba declarado.
Especificación: [PROPUESTA] las consultas habituales deberán
ejecutarse en un máximo de tres segundos para al menos el 95 % de los
casos, con datos piloto de 60 expedientes y concurrencia definida para
las pruebas.
Descripción: el sistema deberá responder de forma adecuada a las
consultas habituales utilizadas durante la planificación y revisión de
carga lectiva.
Criterio cuantitativo propuesto: - Umbral de tiempo: ≤ 3 segundos. -
Porcentaje de cumplimiento: ≥ 95 %. - Datos de prueba: 60 expedientes. -
Concurrencia: debe declararse en el protocolo de pruebas.
Condición importante: este objetivo está marcado como [PROPUESTA].
No constituye un rendimiento medido ni una garantía de capacidad hasta
que se ejecute la prueba en un entorno definido.
Evidencia de cumplimiento: - Protocolo de rendimiento documentado. -
Registro de duración de consultas. - Identificación de datos y
concurrencia utilizados. - Cálculo del porcentaje de consultas que
cumplen el umbral.
RNF-006. Disponibilidad del servicio
Atributo: Disponibilidad.
Verificación definida en la fuente: registro de monitoreo y
ventanas de mantenimiento.
Especificación: [PROPUESTA] se establece como objetivo una
disponibilidad del 99 % durante el periodo de operación piloto,
excluyendo el mantenimiento comunicado.
Descripción: durante el piloto, el servicio deberá contar con
monitoreo que permita conocer sus periodos de funcionamiento y las
interrupciones. Las ventanas de mantenimiento comunicadas deberán
distinguirse de las interrupciones no planificadas.
Condición importante: el 99 % es un objetivo propuesto, no una
disponibilidad comprobada.
Evidencia de cumplimiento: - Registros de monitoreo. - Registro de
incidentes. - Registro de ventanas de mantenimiento. - Cálculo de
disponibilidad sobre el periodo acordado.
RNF-007. Compatibilidad con navegadores y dispositivos
Atributo: Compatibilidad.
Verificación definida en la fuente: pruebas de navegación y
formularios.
Especificación: la interfaz debe ser utilizable en versiones
recientes de Chrome, Edge y Firefox, tanto en escritorio como en
dispositivos móviles.
Descripción: los usuarios deberán poder navegar por el sistema y
utilizar sus formularios en los navegadores indicados y en tamaños de
pantalla de escritorio y móvil.
Evidencia de cumplimiento: - Pruebas de navegación. - Pruebas de
formularios. - Verificación de presentación en escritorio. -
Verificación de presentación en dispositivos móviles. - Registro de
navegadores y versiones probados.
RNF-008. Usabilidad y claridad de la interfaz
Atributo: Usabilidad.
Verificación definida en la fuente: usuarios de prueba completan
el circuito sin intervención del desarrollador.
Especificación: el sistema debe presentar mensajes explícitos de
error, campos requeridos, estados de propuesta y alertas comprensibles.
Descripción: la interfaz deberá comunicar con claridad qué
información falta, qué operación no pudo realizarse, cuál es el estado
de una propuesta y qué significa una alerta de validación.
Evidencia de cumplimiento: - Pruebas de uso con usuarios. -
Observación de la ejecución del circuito principal. - Registro de
dificultades y errores de interpretación. - Verificación de que los
usuarios de prueba pueden completar el circuito sin intervención del
desarrollador.
RNF-009. Accesibilidad de la interfaz
Atributo: Accesibilidad.
Verificación definida en la fuente: revisión funcional de
accesibilidad.
Especificación: [PROPUESTA] se deben utilizar etiquetas en
formularios, permitir navegación por teclado y mantener contraste
adecuado.
Descripción: la interfaz deberá incorporar elementos que faciliten
la comprensión y utilización de formularios y controles, incluyendo
etiquetas asociadas a los campos, navegación por teclado y contraste
visual apropiado.
Condición importante: este requerimiento está marcado como
[PROPUESTA] en la fuente.
Evidencia de cumplimiento: - Revisión funcional de etiquetas. -
Verificación de navegación por teclado. - Revisión del contraste de los
elementos principales.
RNF-010. Respaldo y restauración de la base de datos
Atributo: Respaldo.
Verificación definida en la fuente: restauración de un respaldo
de prueba.
Especificación: [PROPUESTA] se plantea realizar una copia diaria
de la base de datos y un ensayo de restauración antes del piloto.
Descripción: el proyecto deberá contar con un mecanismo de respaldo
que permita recuperar la información ante incidentes. La frecuencia
diaria y la prueba de restauración previa al piloto son propuestas que
deberán incorporarse al procedimiento operativo aprobado.
Condición importante: la especificación no define una política
completa de retención, ubicación, cifrado ni objetivos RPO/RTO. Estos
aspectos requieren definición adicional.
Evidencia de cumplimiento: - Registro de ejecución de respaldos. -
Identificación del respaldo utilizado. - Registro de una restauración de
prueba. - Verificación de integridad de los datos restaurados.
RNF-011. Trazabilidad de eventos críticos
Atributo: Trazabilidad.
Verificación definida en la fuente: consulta del historial de
una propuesta.
Especificación: los eventos críticos deben asociarse a una cuenta y
una marca temporal, sin permitir la edición directa del registro de
auditoría.
Descripción: las operaciones relevantes deberán dejar evidencia de
quién las realizó y cuándo ocurrieron. El historial deberá poder
consultarse según los permisos autorizados.
Evidencia de cumplimiento: - Consulta del historial de una
propuesta. - Identificación de usuario y fecha en eventos relevantes. -
Verificación de que los registros no pueden modificarse mediante
operaciones ordinarias de la aplicación.
RNF-012. Privacidad y limitación de exposición de datos
Atributo: Privacidad.
Verificación definida en la fuente: revisión de roles y datos
expuestos.
Especificación: el sistema debe minimizar los datos personales,
limitar las exportaciones por rol y no utilizar datos reales sin
autorización.
Descripción: la plataforma deberá almacenar y mostrar únicamente la
información personal necesaria para las funciones del sistema. La
exportación de información deberá estar controlada por permisos. Los
datos institucionales reales solo podrán utilizarse con autorización.
Evidencia de cumplimiento: - Revisión de los datos almacenados y
expuestos. - Pruebas de acceso según roles. - Revisión de permisos de
exportación. - Verificación de que los datos utilizados en pruebas
cuentan con autorización o son ficticios/codificados.
RNF-013. Mantenibilidad y reproducibilidad
Atributo: Mantenibilidad.
Verificación definida en la fuente: instalación reproducible en
entorno de pruebas.
Especificación: el sistema debe contar con estructura modular,
migraciones versionadas y documentación de configuración.
Descripción: la organización del código y de la base de datos deberá
facilitar el mantenimiento y la evolución. Los cambios de esquema
deberán conservarse mediante migraciones versionadas. La configuración
necesaria para instalar y ejecutar el sistema deberá documentarse.
Evidencia de cumplimiento: - Revisión de la estructura modular. -
Verificación de migraciones versionadas. - Revisión de la documentación
de configuración. - Instalación reproducible en un entorno de pruebas.
RNF-014. Consistencia de cálculos
Atributo: Consistencia.
Verificación definida en la fuente: comparación de valores del
sistema con casos de referencia.
Especificación: todos los cálculos de cobertura deben utilizar
definiciones únicas y producir resultados reproducibles.
Descripción: los cálculos utilizados en asignaciones, consultas,
indicadores y exportaciones deberán compartir las mismas definiciones.
Un mismo conjunto de datos deberá producir los mismos resultados bajo
las mismas condiciones.
Evidencia de cumplimiento: - Preparación de casos de referencia. -
Comparación de resultados esperados con los resultados del sistema. -
Verificación de consistencia entre pantallas, reportes y
exportaciones. - Pruebas de escenarios límite y de doble conteo.
RNF-015. Escalabilidad y separación de responsabilidades
Atributo: Escalabilidad.
Verificación definida en la fuente: revisión de arquitectura y
pruebas de regresión.
Especificación: [PROPUESTA] se debe separar la persistencia, la
lógica de validación y la presentación para permitir la evolución
posterior del sistema.
Descripción: la arquitectura deberá mantener diferenciadas las
responsabilidades de acceso a datos, aplicación de reglas y presentación
de información. Esta separación permitirá modificar o ampliar
componentes con menor impacto sobre el resto del sistema.
Condición importante: la separación descrita es una propuesta
arquitectónica; no implica que el MVP deba implementarse como
microservicios ni que deba introducirse infraestructura distribuida.
Evidencia de cumplimiento: - Revisión de la arquitectura y de las
dependencias entre capas. - Verificación de que la lógica de validación
no está duplicada en la interfaz. - Ejecución de pruebas de regresión
ante cambios relevantes.
4. Resumen de requerimientos no funcionales
---
Código            Atributo          Prioridad         Naturaleza
cualitativa en el
documento
---
RNF-001           Seguridad         No especificada   Especificación
fuente
RNF-002           Acceso            No especificada   Especificación
fuente
RNF-003           Sesiones          No especificada   Incluye propuesta
de 30 minutos
RNF-004           Integridad        No especificada   Especificación
fuente
RNF-005           Rendimiento       No especificada   Propuesta
cuantitativa
RNF-006           Disponibilidad    No especificada   Propuesta
cuantitativa
RNF-007           Compatibilidad    No especificada   Especificación
fuente
RNF-008           Usabilidad        No especificada   Especificación
fuente
RNF-009           Accesibilidad     No especificada   Propuesta
RNF-010           Respaldo          No especificada   Propuesta
RNF-011           Trazabilidad      No especificada   Especificación
fuente
RNF-012           Privacidad        No especificada   Especificación
fuente
RNF-013           Mantenibilidad    No especificada   Especificación
fuente
RNF-014           Consistencia      No especificada   Especificación
fuente
RNF-015           Escalabilidad     No especificada   Propuesta
Nota: el documento fuente no asigna una prioridad Alta/Media/Baja
individual a los RNF. Por ello, este informe no inventa prioridades.
5. Relación con la arquitectura del sistema
Los requerimientos no funcionales afectan a todos los módulos y capas
del producto.
---
Área técnica            RNF relacionados        Consideración
---
Frontend                RNF-007, RNF-008,       Compatibilidad,
RNF-009                 usabilidad y
accesibilidad.
Backend                 RNF-001, RNF-002,       Seguridad,
RNF-003, RNF-011        autorización, sesiones
y trazabilidad.
Base de datos           RNF-004, RNF-010,       Integridad, respaldo y
RNF-014                 consistencia.
Infraestructura         RNF-001, RNF-005,       HTTPS, rendimiento,
RNF-006, RNF-010        disponibilidad y
recuperación.
Desarrollo y            RNF-013, RNF-015        Modularidad,
mantenimiento                                   migraciones y
separación de
responsabilidades.
Gestión de información  RNF-012                 Privacidad y control de
exposición.
Calidad                 RNF-005, RNF-007,       Verificación de calidad
RNF-008, RNF-009,       y regresión.
RNF-014, RNF-015
6. Estrategia de verificación
Cada requerimiento no funcional deberá contar con evidencia verificable.
La verificación no debe limitarse a una declaración del equipo de
desarrollo.
---
Código                              Verificación requerida
---
RNF-001                             Prueba HTTPS y revisión del
almacenamiento de contraseñas.
RNF-002                             Pruebas de acceso cruzado entre
roles y operaciones.
RNF-003                             Prueba de expiración por
inactividad y bloqueo de acciones
protegidas.
RNF-004                             Pruebas de claves foráneas,
unicidad y transacciones.
RNF-005                             Pruebas de rendimiento con entorno,
datos y concurrencia declarados.
RNF-006                             Monitoreo de disponibilidad y
registro de mantenimiento.
RNF-007                             Pruebas de navegación y formularios
en navegadores y dispositivos
definidos.
RNF-008                             Pruebas de uso con usuarios que
completen el circuito principal.
RNF-009                             Revisión funcional de etiquetas,
teclado y contraste.
RNF-010                             Ejecución y restauración de un
respaldo de prueba.
RNF-011                             Consulta del historial de una
propuesta y revisión de protección
del log.
RNF-012                             Revisión de roles, datos expuestos
y permisos de exportación.
RNF-013                             Instalación reproducible en un
entorno de pruebas.
RNF-014                             Comparación de cálculos con casos
de referencia.
RNF-015                             Revisión arquitectónica y pruebas
de regresión.
7. Aspectos que requieren definición adicional
La especificación fuente no detalla todos los parámetros necesarios para
verificar los RNF. Antes de establecerlos como compromisos de
producción, deberán definirse:
Versiones concretas de navegadores que se soportarán.
Entorno, volumen de datos y concurrencia para pruebas de
rendimiento.
Método y periodo de medición de disponibilidad.
Tiempo de expiración de sesión que aprobará la institución.
Frecuencia, retención, cifrado y ubicación de respaldos.
Objetivos de recuperación de datos y servicio, si se requieren.
Criterios de accesibilidad que se utilizarán para evaluar la
interfaz.
Política de retención y eliminación de datos personales.
Volumen esperado de usuarios, propuestas y documentos.
Alcance de crecimiento previsto para evaluar escalabilidad.
Estos parámetros no deben inventarse. Deben acordarse y documentarse
según el entorno de operación del sistema.
8. Criterio de cumplimiento
Un requerimiento no funcional se considerará verificado cuando:
La especificación haya sido interpretada sin ambigüedad.
Se haya definido un entorno o escenario de prueba reproducible.
Se haya ejecutado el mecanismo de verificación indicado.
Se haya conservado evidencia del resultado.
Las desviaciones se hayan documentado.
Las correcciones se hayan probado nuevamente.
Los objetivos marcados como [PROPUESTA] deberán distinguirse de las
obligaciones institucionales confirmadas. No se reportarán como
cumplidos antes de contar con evidencia.
9. Conclusión
Los quince requerimientos no funcionales establecen las condiciones de
seguridad, acceso, integridad, rendimiento, disponibilidad,
compatibilidad, usabilidad, accesibilidad, respaldo, trazabilidad,
privacidad, mantenibilidad, consistencia y escalabilidad que deberá
considerar el Sistema Web de Gestión de Carga Lectiva Docente.
Estos requerimientos deberán incorporarse desde el diseño y verificarse
mediante pruebas y evidencias. Los valores cuantitativos y controles
marcados como [PROPUESTA] ---como la expiración de sesión de 30
minutos, el objetivo de rendimiento, la disponibilidad del 99 %, la
copia diaria, los controles de accesibilidad y la separación
arquitectónica--- requieren validación antes de convertirse en
compromisos definitivos.
10. Referencia de origen
Documento fuente: Requerimientos_Kely_Sedano.docx, sección 4,
"Requerimientos no funcionales", páginas 5 y 6 del documento.
Los códigos RNF-001 a RNF-015, sus atributos, especificaciones y
verificaciones se conservan de la fuente. Las explicaciones descriptivas
se han añadido para facilitar su comprensión e implementación,
distinguiendo expresamente las propuestas.
Nombre sugerido del archivo:
`REQUERIMIENTOS_NO_FUNCIONALES_UPLA.md`.