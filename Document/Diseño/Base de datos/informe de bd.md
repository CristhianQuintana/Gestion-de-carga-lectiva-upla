INFORME TÉCNICO DE DISEÑO DE BASE DE DATOS
Sistema web de gestión de carga lectiva docente
Facultad de Medicina Humana -- Universidad Peruana Los Andes (UPLA)
Versión: 1.0  
Tipo de documento: Diseño conceptual y lógico de base de datos  
Motor de base de datos propuesto: PostgreSQL  
Convención de nomenclatura: Español, `snake_case`  
Alcance: Facultad de Medicina Humana -- UPLA  
Estado: Propuesta técnica para validación institucional
---
Control del documento
---
Elemento                            Descripción
---
Proyecto                            Sistema web de gestión de carga
lectiva docente
Organización                        Facultad de Medicina Humana -- UPLA
Documento                           Informe de diseño de base de datos
Nivel de diseño                     Modelo conceptual y modelo lógico
Gestor de base de datos             PostgreSQL
Convención                          Nombres en español, minúsculas y
`snake_case`
Alcance institucional               Una facultad
Base funcional                      Especificación técnica del MVP y
requerimientos funcionales, no
funcionales y reglas de negocio del
proyecto
1. Introducción
El presente documento establece el diseño conceptual y lógico de la base
de datos del sistema web de gestión de carga lectiva docente de la
Facultad de Medicina Humana de la Universidad Peruana Los Andes (UPLA).
La base de datos constituye el componente encargado de almacenar,
relacionar y preservar la información necesaria para gestionar los
periodos académicos, asignaturas, docentes, secciones, demanda
académica, disponibilidad, perfiles, asignaciones, propuestas,
revisiones, aprobaciones, indicadores y operaciones de auditoría.
El diseño parte de la necesidad de centralizar información que
actualmente puede encontrarse distribuida en archivos y registros
independientes. Por ello, se priorizan la integridad referencial, la
reducción de redundancia, la trazabilidad histórica y la consistencia de
los cálculos.
Se propone PostgreSQL como sistema gestor de base de datos relacional.
La elección es una decisión técnica de diseño y no debe interpretarse
como una determinación institucional previa.
El informe desarrolla los modelos conceptual y lógico. El modelo físico
---incluidos los scripts SQL definitivos, índices específicos,
restricciones avanzadas y configuración del servidor--- deberá
construirse y validarse a partir de este diseño.
2. Objetivos
2.1. Objetivo general
Diseñar una estructura de base de datos relacional, normalizada y
escalable que permita almacenar y gestionar de manera consistente la
información del proceso de planificación, asignación, revisión y
aprobación de la carga lectiva docente.
2.2. Objetivos específicos
Identificar las entidades de información necesarias para cubrir los
módulos funcionales del sistema.
Definir los atributos principales y las relaciones entre entidades.
Establecer claves primarias, claves foráneas, restricciones de
unicidad y reglas de integridad.
Reducir la redundancia mediante normalización hasta, como mínimo, la
tercera forma normal cuando corresponda.
Preservar las versiones de propuestas y el historial de revisiones y
aprobaciones.
Preparar el diseño para incorporar nuevos periodos, asignaturas,
docentes, reglas y procesos sin rediseñar las entidades centrales.
Facilitar la generación de reportes e indicadores trazables.
3. Alcance y límites
3.1. Alcance incluido
La base de datos cubrirá los siguientes dominios:
Seguridad, usuarios, roles y permisos.
Catálogos académicos.
Periodos, asignaturas, ciclos, docentes y secciones.
Componentes de sección de teoría y práctica.
Demanda académica y sus fuentes de sustento.
Disponibilidad docente.
Requisitos y evidencias de perfil docente.
Reglas y rangos de carga lectiva.
Propuestas y versiones de propuestas.
Asignaciones y bloques horarios.
Excepciones justificadas y autorizadas.
Revisión y aprobación.
Auditoría.
Indicadores y registros de evaluación.
3.2. Fuera de alcance
No se contempla en el MVP:
Matrícula de estudiantes.
Pagos, asistencia y calificaciones.
Aula virtual.
Gestión integral de aulas.
Optimización automática de horarios o asignaciones mediante
algoritmos de investigación de operaciones.
Integración con un ERP universitario.
Firma digital certificada.
3.3. Límite institucional
El modelo se diseña exclusivamente para la Facultad de Medicina Humana
de la UPLA. No se incorporan entidades de instituciones o facultades
múltiples en esta versión.
La estructura modular no impide una ampliación futura, pero no se
añadirán tablas, relaciones ni reglas multinstitucionales que no sean
necesarias para el alcance aprobado.
4. Requerimientos de información
El modelo debe permitir responder, como mínimo, a las siguientes
necesidades:
---
Código                  Necesidad de            Entidades involucradas
información
---
DI-01                   Identificar usuarios y  usuarios, roles, permisos,
sus permisos            usuario_roles, rol_permisos
DI-02                   Registrar periodos      periodos_academicos
académicos
DI-03                   Administrar asignaturas asignaturas,
y ciclos                ciclos_academicos
DI-04                   Mantener el catálogo de docentes, tipos_dedicacion
docentes
DI-05                   Registrar secciones y   secciones,
componentes             componentes_seccion
DI-06                   Documentar la demanda   demandas_academicas,
académica               fuentes_evidencia
DI-07                   Consultar               disponibilidades_docentes
disponibilidad por  
docente y periodo
DI-08                   Verificar requisitos de requisitos_perfil,
perfil                  perfiles_docentes
DI-09                   Configurar rangos de    reglas_carga_lectiva
horas lectivas
DI-10                   Asignar docentes a      asignaciones
componentes
DI-11                   Registrar horarios de   bloques_horarios
asignación
DI-12                   Conservar versiones de  propuestas_carga,
propuestas              versiones_propuesta
DI-13                   Registrar revisión y    revisiones, aprobaciones
aprobación
DI-14                   Registrar excepciones   excepciones_asignacion
autorizadas
DI-15                   Mantener trazabilidad   auditoria
de operaciones
DI-16                   Conservar resultados de indicadores,
indicadores             cortes_indicadores
5. Criterios generales de diseño
5.1. Modelo relacional centralizado
Se propone una única base de datos PostgreSQL para el MVP. La separación
se realizará por dominios funcionales y módulos de aplicación, no
mediante múltiples bases de datos independientes.
5.2. Integridad referencial
Las relaciones entre entidades se implementarán mediante claves
foráneas. Las operaciones de eliminación y actualización deberán
definirse de forma explícita para evitar pérdida de historial.
Como criterio general:
Evitar `ON DELETE CASCADE` en entidades que tengan historial
académico o de aprobación.
Preferir desactivación lógica cuando se requiera conservar
trazabilidad.
Utilizar transacciones para operaciones que involucren varias
tablas.
Validar las reglas críticas tanto en el backend como en la base de
datos cuando sea posible.
5.3. Persistencia histórica
Las propuestas y sus versiones deben conservarse de forma independiente.
Una versión enviada a revisión no debe modificarse directamente. Las
correcciones posteriores deben generar una nueva versión, manteniendo la
anterior y sus decisiones.
5.4. Datos calculados
Los totales de horas, cobertura y porcentajes deben derivarse de los
registros válidos de la propuesta y de reglas vigentes. Si se almacenan
resultados históricos o cortes de indicadores, deben identificarse como
fotografías de un momento determinado y conservar su fecha y contexto.
5.5. Documentos y archivos
Los archivos de sustento no deben almacenarse como rutas locales
arbitrarias ni exponerse públicamente. La base de datos conservará
metadatos y una referencia segura al almacenamiento de archivos. El
almacenamiento físico puede ser un servicio protegido independiente.
6. Convenciones de nomenclatura
Se utilizará nomenclatura en español, con minúsculas y `snake_case`.
---
Elemento                Convención                          Ejemplo
---
Tablas                  Sustantivo plural                   `periodos_academicos`
Columnas                `snake_case`                        `fecha_inicio`
Clave primaria          `id_<entidad>`                      `id_docente`
Clave foránea           `id_<entidad_referenciada>`         `id_periodo`
Índice                  `idx_<tabla>_<columnas>`            `idx_asignaciones_docente`
Restricción única       `uq_<tabla>_<columnas>`             `uq_usuarios_correo`
Clave foránea           `fk_<tabla>_<tabla_referenciada>`   `fk_secciones_asignaturas`
Restricción CHECK       `ck_<tabla>_<regla>`                `ck_bloques_horarios_intervalo`
6.1. Reglas de nomenclatura
No utilizar espacios, tildes ni caracteres especiales.
No mezclar español e inglés en nombres de tablas y columnas.
Utilizar nombres descriptivos y evitar abreviaturas ambiguas.
Mantener el mismo nombre para una misma entidad en todo el modelo.
Nombrar las claves foráneas según la entidad referenciada.
Evitar nombres genéricos como `data`, `info`, `tipo` o `valor`
cuando se pueda precisar su significado.
No almacenar listas de identificadores separadas por comas en una
columna.
Reservar JSONB para información complementaria flexible, no para
reemplazar relaciones normalizadas.
7. Modelo conceptual de datos
El modelo conceptual identifica las entidades del dominio y sus
relaciones, sin entrar todavía en todos los detalles de implementación
física.
7.1. Entidades por dominio
---
Dominio                 Entidades               Descripción
---
Seguridad               Usuario, Rol, Permiso   Identidad y
autorización de
operaciones
Catálogos académicos    Periodo académico,      Estructura académica
Ciclo académico,        necesaria para
Asignatura, Docente,    planificar
Tipo de dedicación,  
Sección, Componente de  
sección
Demanda                 Demanda académica,      Necesidad de
Fuente de evidencia     programación y sustento
Disponibilidad y perfil Disponibilidad docente, Condiciones de
Requisito de perfil,    disponibilidad y
Perfil docente          aptitud
Reglas                  Regla de carga lectiva  Rangos configurables
por periodo y
dedicación
Propuestas              Propuesta de carga,     Contenedor de
Versión de propuesta    planificación e
historial de versiones
Asignación              Asignación, Bloque      Distribución de
horario, Excepción de   docentes y horarios
asignación
Flujo de aprobación     Revisión, Aprobación    Dictámenes y decisiones
Control y evaluación    Auditoría, Indicador,   Trazabilidad y
Corte de indicador      resultados observables
7.2. Descripción de entidades
Usuario: representa una cuenta que puede autenticarse en el sistema.
No todos los docentes necesitan tener una cuenta.
Rol: agrupa permisos que determinan las operaciones autorizadas.
Permiso: representa una acción autorizable dentro de un módulo.
Periodo académico: identifica el periodo en el que se organiza la
programación lectiva.
Ciclo académico: clasifica las asignaturas según la estructura
curricular definida por la facultad.
Asignatura: representa una unidad curricular del catálogo.
Docente: almacena la información académica y administrativa mínima
del profesor.
Tipo de dedicación: clasifica el régimen o modalidad de dedicación
que se utiliza para aplicar reglas de carga.
Sección: representa la apertura de una asignatura en un periodo
académico.
Componente de sección: representa una unidad asignable de la
sección, como teoría o práctica.
Demanda académica: documenta la necesidad de programación de una
sección.
Fuente de evidencia: identifica el sustento documental de datos o
decisiones.
Disponibilidad docente: registra franjas de disponibilidad de un
docente para un periodo.
Requisito de perfil: describe una condición que puede exigirse para
una asignatura.
Perfil docente: registra el cumplimiento verificado de un requisito
por parte de un docente.
Regla de carga lectiva: configura rangos de horas aplicables según
periodo y tipo de dedicación.
Propuesta de carga: agrupa la planificación de carga lectiva de un
periodo.
Versión de propuesta: conserva una versión identificable y auditable
de una propuesta.
Asignación: vincula un docente con un componente de sección dentro
de una versión de propuesta.
Bloque horario: representa un intervalo temporal asociado a una
asignación.
Excepción de asignación: registra una excepción autorizada a una
validación o regla.
Revisión: registra el dictamen emitido por el responsable académico.
Aprobación: registra la decisión de la autoridad competente.
Auditoría: conserva los eventos relevantes ejecutados por los
usuarios.
Indicador: define un indicador de seguimiento o evaluación.
Corte de indicador: conserva los valores calculados para un periodo
y momento determinados.
7.3. Diagrama entidad-relación conceptual
``` mermaid
erDiagram
    USUARIOS }o--o{ ROLES : posee
    ROLES }o--o{ PERMISOS : autoriza

    PERIODOS_ACADEMICOS ||--o{ SECCIONES : comprende
    ASIGNATURAS ||--o{ SECCIONES : organiza
    CICLOS_ACADEMICOS ||--o{ ASIGNATURAS : clasifica
    SECCIONES ||--|{ COMPONENTES_SECCION : contiene

    SECCIONES ||--o{ DEMANDAS_ACADEMICAS : registra
    FUENTES_EVIDENCIA ||--o{ DEMANDAS_ACADEMICAS : sustenta

    TIPOS_DEDICACION ||--o{ DOCENTES : clasifica
    DOCENTES ||--o{ DISPONIBILIDADES_DOCENTES : registra
    PERIODOS_ACADEMICOS ||--o{ DISPONIBILIDADES_DOCENTES : delimita

    ASIGNATURAS ||--o{ REQUISITOS_PERFIL : exige
    DOCENTES ||--o{ PERFILES_DOCENTES : acredita
    REQUISITOS_PERFIL ||--o{ PERFILES_DOCENTES : evalua

    PERIODOS_ACADEMICOS ||--o{ REGLAS_CARGA_LECTIVA : configura
    TIPOS_DEDICACION ||--o{ REGLAS_CARGA_LECTIVA : aplica

    PERIODOS_ACADEMICOS ||--o{ PROPUESTAS_CARGA : contiene
    PROPUESTAS_CARGA ||--|{ VERSIONES_PROPUESTA : conserva
    VERSIONES_PROPUESTA ||--o{ ASIGNACIONES : contiene
    COMPONENTES_SECCION ||--o{ ASIGNACIONES : recibe
    DOCENTES ||--o{ ASIGNACIONES : asume
    ASIGNACIONES ||--o{ BLOQUES_HORARIOS : programa
    ASIGNACIONES ||--o{ EXCEPCIONES_ASIGNACION : registra

    VERSIONES_PROPUESTA ||--o{ REVISIONES : recibe
    VERSIONES_PROPUESTA ||--o{ APROBACIONES : recibe
    USUARIOS ||--o{ REVISIONES : realiza
    USUARIOS ||--o{ APROBACIONES : decide
    USUARIOS ||--o{ AUDITORIA : genera

    INDICADORES ||--o{ CORTES_INDICADORES : registra
    PERIODOS_ACADEMICOS ||--o{ CORTES_INDICADORES : contextualiza
```
> El diagrama conceptual muestra las relaciones principales. Las tablas
> intermedias que resuelven relaciones muchos a muchos se detallan en el
> modelo lógico.
8. Modelo lógico de datos
El modelo lógico define las tablas, atributos, tipos de datos propuestos
y restricciones. Los tipos indicados son compatibles con PostgreSQL y
constituyen una especificación previa al script físico definitivo.
8.1. Notación
PK: clave primaria.
FK: clave foránea.
UK: valor único.
NN: obligatorio (`NOT NULL`).
NULL: opcional.
DF: valor predeterminado (`DEFAULT`).
CK: restricción de validación (`CHECK`).
8.2. Dominio de seguridad
Tabla: `usuarios`
Campo               Tipo PostgreSQL   Restricción   Descripción
---
`id_usuario`        BIGINT            PK            Identificador del usuario
`nombres`           VARCHAR(100)      NN            Nombres
`apellidos`         VARCHAR(100)      NN            Apellidos
`correo`            VARCHAR(150)      NN, UK        Correo de acceso
`contrasena_hash`   VARCHAR(255)      NN            Hash de contraseña
`estado`            BOOLEAN           NN, DF TRUE   Estado de la cuenta
`ultimo_acceso`     TIMESTAMPTZ       NULL          Último acceso
`creado_en`         TIMESTAMPTZ       NN            Fecha de creación
`actualizado_en`    TIMESTAMPTZ       NN            Última actualización
Tabla: `roles`
Campo           Tipo PostgreSQL   Restricción   Descripción
---
`id_rol`        BIGINT            PK            Identificador
`nombre`        VARCHAR(60)       NN, UK        Nombre del rol
`descripcion`   TEXT              NULL          Descripción
`estado`        BOOLEAN           NN, DF TRUE   Estado
Tabla: `permisos`
Campo           Tipo PostgreSQL   Restricción   Descripción
---
`id_permiso`    BIGINT            PK            Identificador
`nombre`        VARCHAR(80)       NN, UK        Código o nombre del permiso
`modulo`        VARCHAR(80)       NN            Módulo funcional
`descripcion`   TEXT              NULL          Descripción
Tabla: `usuario_roles`
Campo           Tipo PostgreSQL   Restricción   Descripción
---
`id_usuario`    BIGINT            PK, FK        Usuario relacionado
`id_rol`        BIGINT            PK, FK        Rol relacionado
`asignado_en`   TIMESTAMPTZ       NN            Fecha de asignación
Clave primaria compuesta: (`id_usuario`, `id_rol`).
Tabla: `rol_permisos`
Campo          Tipo PostgreSQL   Restricción   Descripción
---
`id_rol`       BIGINT            PK, FK        Rol relacionado
`id_permiso`   BIGINT            PK, FK        Permiso relacionado
Clave primaria compuesta: (`id_rol`, `id_permiso`).
8.3. Dominio de catálogos académicos
Tabla: `periodos_academicos`
Campo            Tipo PostgreSQL   Restricción   Descripción
---
`id_periodo`     BIGINT            PK            Identificador
`codigo`         VARCHAR(20)       NN, UK        Código del periodo
`nombre`         VARCHAR(100)      NN            Nombre
`fecha_inicio`   DATE              NN            Inicio del periodo
`fecha_fin`      DATE              NN            Fin del periodo
`estado`         VARCHAR(20)       NN            Estado del periodo
`creado_en`      TIMESTAMPTZ       NN            Fecha de registro
Restricción: `fecha_fin` debe ser posterior o igual a `fecha_inicio`.
Los valores permitidos de `estado` deben definirse mediante catálogo o
restricción controlada.
Tabla: `ciclos_academicos`
Campo           Tipo PostgreSQL   Restricción   Descripción
---
`id_ciclo`      BIGINT            PK            Identificador
`nombre`        VARCHAR(50)       NN, UK        Nombre del ciclo
`descripcion`   TEXT              NULL          Descripción
Tabla: `asignaturas`
Campo             Tipo PostgreSQL   Restricción   Descripción
---
`id_asignatura`   BIGINT            PK            Identificador
`id_ciclo`        BIGINT            FK, NN        Ciclo académico
`codigo`          VARCHAR(30)       NN, UK        Código
`nombre`          VARCHAR(150)      NN            Nombre
`descripcion`     TEXT              NULL          Descripción
`estado`          BOOLEAN           NN, DF TRUE   Estado
La unicidad global del código debe confirmarse con el catálogo oficial.
Si el código solo es único dentro de un plan curricular, la restricción
deberá ajustarse al ámbito real.
Tabla: `tipos_dedicacion`
Campo                  Tipo PostgreSQL   Restricción   Descripción
---
`id_tipo_dedicacion`   BIGINT            PK            Identificador
`nombre`               VARCHAR(80)       NN, UK        Tipo de dedicación
`descripcion`          TEXT              NULL          Descripción
`estado`               BOOLEAN           NN, DF TRUE   Estado
Tabla: `docentes`
---
Campo                    Tipo PostgreSQL   Restricción       Descripción
---
`id_docente`             BIGINT            PK                Identificador
`id_usuario`             BIGINT            FK, NULL, UK      Cuenta asociada,
si existe
`id_tipo_dedicacion`     BIGINT            FK, NN            Tipo de
dedicación
`codigo_docente`         VARCHAR(30)       NN, UK            Código
institucional
`nombres`                VARCHAR(100)      NN                Nombres
`apellidos`              VARCHAR(100)      NN                Apellidos
`correo_institucional`   VARCHAR(150)      NULL, UK          Correo
institucional
`estado`                 BOOLEAN           NN, DF TRUE       Estado
`creado_en`              TIMESTAMPTZ       NN                Fecha de creación
La relación entre docente y usuario es opcional. Un docente puede estar
registrado en el catálogo sin disponer de una cuenta de acceso.
Tabla: `secciones`
Campo               Tipo PostgreSQL   Restricción   Descripción
---
`id_seccion`        BIGINT            PK            Identificador
`id_asignatura`     BIGINT            FK, NN        Asignatura
`id_periodo`        BIGINT            FK, NN        Periodo
`codigo`            VARCHAR(30)       NN            Código de sección
`numero_vacantes`   INTEGER           NULL          Vacantes previstas
`estado`            VARCHAR(20)       NN            Estado
`creado_en`         TIMESTAMPTZ       NN            Fecha de registro
Restricción única: (`id_asignatura`, `id_periodo`, `codigo`).
Tabla: `componentes_seccion`
Campo                Tipo PostgreSQL   Restricción   Descripción
---
`id_componente`      BIGINT            PK            Identificador
`id_seccion`         BIGINT            FK, NN        Sección
`tipo_componente`    VARCHAR(20)       NN            Teoría o práctica
`horas_requeridas`   NUMERIC(7,2)      NN            Horas requeridas
`descripcion`        TEXT              NULL          Descripción
`estado`             BOOLEAN           NN, DF TRUE   Estado
Restricciones: - `horas_requeridas > 0`. - `tipo_componente` limitado a
los valores institucionalmente aceptados, inicialmente `TEORIA` y
`PRACTICA`. - Debe evaluarse si una sección puede tener más de un
componente del mismo tipo. No se impondrá unicidad por tipo sin validar
esta regla.
8.4. Dominio de demanda y evidencias
Tabla: `fuentes_evidencia`
Campo              Tipo PostgreSQL   Restricción   Descripción
---
`id_fuente`        BIGINT            PK            Identificador
`tipo`             VARCHAR(40)       NN            Tipo de fuente
`codigo`           VARCHAR(100)      NULL          Código o referencia
`descripcion`      TEXT              NN            Descripción
`ruta_archivo`     TEXT              NULL          Referencia segura al archivo
`registrado_por`   BIGINT            FK, NN        Usuario que registra
`registrado_en`    TIMESTAMPTZ       NN            Fecha de registro
Tabla: `demandas_academicas`
Campo                 Tipo PostgreSQL   Restricción   Descripción
---
`id_demanda`          BIGINT            PK            Identificador
`id_seccion`          BIGINT            FK, NN        Sección relacionada
`id_fuente`           BIGINT            FK, NULL      Fuente principal de sustento
`cantidad_estimada`   INTEGER           NULL          Demanda estimada
`fecha_registro`      DATE              NN            Fecha del registro
`observacion`         TEXT              NULL          Observación
`estado`              VARCHAR(30)       NN            Estado de sustentación
`registrado_por`      BIGINT            FK, NN        Usuario responsable
La cardinalidad de demandas por sección debe confirmarse. Si se requiere
un único registro vigente, se aplicará una regla de unicidad o vigencia.
Si se necesita historial de múltiples registros, se conservarán varios
registros con fechas y estados.
Si una demanda puede tener varias fuentes, se recomienda incorporar
`demanda_fuentes(id_demanda, id_fuente)` con clave primaria compuesta,
en lugar de almacenar varios identificadores en una sola columna.
8.5. Dominio de disponibilidad y perfiles
Tabla: `disponibilidades_docentes`
Campo                     Tipo PostgreSQL   Restricción   Descripción
---
`id_disponibilidad`       BIGINT            PK            Identificador
`id_docente`              BIGINT            FK, NN        Docente
`id_periodo`              BIGINT            FK, NN        Periodo
`dia_semana`              SMALLINT          NN            Día de la semana
`hora_inicio`             TIME              NN            Inicio
`hora_fin`                TIME              NN            Fin
`fecha_inicio_vigencia`   DATE              NN            Inicio de vigencia
`fecha_fin_vigencia`      DATE              NULL          Fin de vigencia
`id_fuente`               BIGINT            FK, NULL      Sustento
`estado`                  BOOLEAN           NN, DF TRUE   Estado
Restricciones: - `dia_semana BETWEEN 1 AND 7`. -
`hora_fin > hora_inicio`. - La fecha final de vigencia no puede ser
anterior a la inicial.
La estructura supone disponibilidad semanal recurrente. Si la
institución registra disponibilidad por fecha concreta, el modelo deberá
ajustarse para representar fechas y sesiones específicas.
Tabla: `requisitos_perfil`
Campo              Tipo PostgreSQL   Restricción   Descripción
---
`id_requisito`     BIGINT            PK            Identificador
`id_asignatura`    BIGINT            FK, NN        Asignatura
`nombre`           VARCHAR(120)      NN            Nombre del requisito
`descripcion`      TEXT              NULL          Descripción
`es_obligatorio`   BOOLEAN           NN            Indica obligatoriedad
`estado`           BOOLEAN           NN, DF TRUE   Estado
Tabla: `perfiles_docentes`
Campo                  Tipo PostgreSQL   Restricción   Descripción
---
`id_perfil`            BIGINT            PK            Identificador
`id_docente`           BIGINT            FK, NN        Docente
`id_requisito`         BIGINT            FK, NN        Requisito
`cumple`               BOOLEAN           NN            Resultado de verificación
`observacion`          TEXT              NULL          Observación
`fecha_verificacion`   TIMESTAMPTZ       NN            Fecha
`verificado_por`       BIGINT            FK, NN        Usuario verificador
Si solo se almacena el estado vigente, puede aplicarse
`UNIQUE(id_docente, id_requisito)`. Si se necesita historial, se debe
separar la entidad de evaluación histórica y no sobrescribir
verificaciones anteriores.
8.6. Dominio de reglas de carga
Tabla: `reglas_carga_lectiva`
Campo                     Tipo PostgreSQL   Restricción   Descripción
---
`id_regla`                BIGINT            PK            Identificador
`id_periodo`              BIGINT            FK, NN        Periodo
`id_tipo_dedicacion`      BIGINT            FK, NN        Tipo de dedicación
`horas_minimas`           NUMERIC(7,2)      NN            Límite inferior
`horas_maximas`           NUMERIC(7,2)      NN            Límite superior
`fecha_inicio_vigencia`   DATE              NN            Inicio de vigencia
`fecha_fin_vigencia`      DATE              NULL          Fin de vigencia
`fuente_normativa`        TEXT              NULL          Referencia normativa
`estado`                  BOOLEAN           NN, DF TRUE   Estado
Restricciones: - `horas_minimas >= 0`. -
`horas_maximas >= horas_minimas`. - La vigencia debe ser válida. - No
deben existir reglas vigentes contradictorias para la misma combinación,
salvo que la política institucional defina ámbitos adicionales.
No se establecerán valores predeterminados de horas mínimas o máximas
sin validación institucional.
8.7. Dominio de propuestas y asignaciones
Tabla: `propuestas_carga`
Campo            Tipo PostgreSQL   Restricción   Descripción
---
`id_propuesta`   BIGINT            PK            Identificador
`id_periodo`     BIGINT            FK, NN        Periodo
`nombre`         VARCHAR(150)      NN            Nombre de la propuesta
`estado`         VARCHAR(30)       NN            Estado general
`creada_por`     BIGINT            FK, NN        Usuario creador
`creada_en`      TIMESTAMPTZ       NN            Fecha de creación
Tabla: `versiones_propuesta`
Campo                   Tipo PostgreSQL   Restricción   Descripción
---
`id_version`            BIGINT            PK            Identificador
`id_propuesta`          BIGINT            FK, NN        Propuesta
`numero_version`        INTEGER           NN            Número de versión
`estado`                VARCHAR(30)       NN            Estado de la versión
`version_anterior_id`   BIGINT            FK, NULL      Versión de origen
`creada_por`            BIGINT            FK, NN        Usuario creador
`creada_en`             TIMESTAMPTZ       NN            Fecha de creación
`enviada_revision_en`   TIMESTAMPTZ       NULL          Fecha de envío
Restricciones: - `UNIQUE(id_propuesta, numero_version)`. -
`numero_version > 0`. - La versión anterior debe pertenecer a la misma
propuesta. - Una versión enviada o aprobada debe quedar protegida contra
modificaciones ordinarias.
Tabla: `asignaciones`
Campo               Tipo PostgreSQL   Restricción   Descripción
---
`id_asignacion`     BIGINT            PK            Identificador
`id_version`        BIGINT            FK, NN        Versión de propuesta
`id_componente`     BIGINT            FK, NN        Componente de sección
`id_docente`        BIGINT            FK, NN        Docente asignado
`horas_asignadas`   NUMERIC(7,2)      NN            Horas asignadas
`observacion`       TEXT              NULL          Observación
`estado`            VARCHAR(20)       NN            Estado
`creada_en`         TIMESTAMPTZ       NN            Fecha de creación
Restricciones y validaciones: - `horas_asignadas > 0`. - La combinación
de versión, componente y docente no debe duplicarse sin una
justificación funcional. - La suma de asignaciones no debe superar la
demanda requerida cuando la regla aplicable lo impida. - Debe impedirse
el doble conteo de horas cubiertas. - El docente y el componente deben
corresponder a la misma planificación académica.
No se recomienda una restricción única automática sobre (`id_version`,
`id_componente`, `id_docente`) hasta confirmar si se permiten varias
asignaciones diferenciadas del mismo docente al mismo componente.
Tabla: `bloques_horarios`
Campo             Tipo PostgreSQL   Restricción   Descripción
---
`id_bloque`       BIGINT            PK            Identificador
`id_asignacion`   BIGINT            FK, NN        Asignación
`dia_semana`      SMALLINT          NN            Día
`hora_inicio`     TIME              NN            Inicio
`hora_fin`        TIME              NN            Fin
`fecha_inicio`    DATE              NULL          Inicio de vigencia
`fecha_fin`       DATE              NULL          Fin de vigencia
Restricciones: - `dia_semana BETWEEN 1 AND 7`. -
`hora_fin > hora_inicio`. - La fecha final, si existe, no puede ser
anterior a la inicial.
La prevención de solapamientos debe considerar docente, versión, día y
vigencia. Una restricción avanzada de PostgreSQL ---por ejemplo,
mediante rangos y exclusión--- puede evaluarse en el modelo físico, una
vez cerrada la semántica temporal de los bloques.
Tabla: `excepciones_asignacion`
Campo              Tipo PostgreSQL   Restricción   Descripción
---
`id_excepcion`     BIGINT            PK            Identificador
`id_asignacion`    BIGINT            FK, NN        Asignación
`tipo`             VARCHAR(50)       NN            Tipo de excepción
`motivo`           TEXT              NN            Justificación
`autorizado_por`   BIGINT            FK, NN        Usuario autorizador
`autorizado_en`    TIMESTAMPTZ       NN            Fecha de autorización
`estado`           VARCHAR(20)       NN            Estado
8.8. Dominio de revisión y aprobación
Tabla: `revisiones`
Campo           Tipo PostgreSQL   Restricción   Descripción
---
`id_revision`   BIGINT            PK            Identificador
`id_version`    BIGINT            FK, NN        Versión revisada
`id_revisor`    BIGINT            FK, NN        Usuario revisor
`dictamen`      VARCHAR(30)       NN            Conforme u observada
`comentarios`   TEXT              NULL          Observaciones
`revisado_en`   TIMESTAMPTZ       NN            Fecha de revisión
Tabla: `aprobaciones`
Campo             Tipo PostgreSQL   Restricción   Descripción
---
`id_aprobacion`   BIGINT            PK            Identificador
`id_version`      BIGINT            FK, NN        Versión evaluada
`id_autoridad`    BIGINT            FK, NN        Usuario aprobador
`decision`        VARCHAR(20)       NN            Aprueba o rechaza
`motivo`          TEXT              NULL          Sustento de la decisión
`decidido_en`     TIMESTAMPTZ       NN            Fecha de decisión
La aprobación debe realizarse únicamente cuando exista una revisión
previa fechada y conforme, y cuando la autoridad tenga el permiso
correspondiente. La regla debe validarse en una transacción de servidor.
La separación de revisor y aprobador debe confirmarse con el
procedimiento institucional.
8.9. Dominio de auditoría e indicadores
Tabla: `auditoria`
Campo             Tipo PostgreSQL   Restricción   Descripción
---
`id_evento`       BIGINT            PK            Identificador
`id_usuario`      BIGINT            FK, NULL      Usuario responsable
`entidad`         VARCHAR(80)       NN            Entidad lógica afectada
`referencia_id`   BIGINT            NN            Identificador del registro afectado
`accion`          VARCHAR(30)       NN            Operación
`detalle`         JSONB             NULL          Información complementaria
`fecha`           TIMESTAMPTZ       NN            Fecha del evento
La relación entre `entidad` y `referencia_id` es polimórfica: no se
implementa como una FK convencional hacia todas las tablas. La
integridad de esa referencia debe controlarse mediante la lógica de
auditoría y los permisos correspondientes.
Tabla: `indicadores`
Campo            Tipo PostgreSQL   Restricción   Descripción
---
`id_indicador`   BIGINT            PK            Identificador
`codigo`         VARCHAR(30)       NN, UK        Código
`nombre`         VARCHAR(150)      NN            Nombre
`descripcion`    TEXT              NULL          Descripción
`formula`        TEXT              NULL          Fórmula documentada
`estado`         BOOLEAN           NN, DF TRUE   Estado
Tabla: `cortes_indicadores`
Campo                   Tipo PostgreSQL   Restricción   Descripción
---
`id_corte`              BIGINT            PK            Identificador
`id_indicador`          BIGINT            FK, NN        Indicador
`id_periodo`            BIGINT            FK, NN        Periodo
`numerador`             NUMERIC(12,2)     NN            Numerador
`denominador`           NUMERIC(12,2)     NN            Denominador
`resultado`             NUMERIC(8,2)      NULL          Resultado porcentual
`motivo_no_aplicable`   TEXT              NULL          Motivo si no aplica
`calculado_en`          TIMESTAMPTZ       NN            Fecha de cálculo
Cuando el denominador sea cero, el resultado debe permanecer nulo y debe
registrarse el motivo de no aplicabilidad. No se debe registrar cero por
ciento como si fuera un resultado válido.
9. Relaciones y cardinalidades
    N.º Entidad origen        Entidad destino             Cardinalidad
---
      1 usuarios              usuario_roles               1:N
      2 roles                 usuario_roles               1:N
      3 roles                 rol_permisos                1:N
      4 permisos              rol_permisos                1:N
      5 ciclos_academicos     asignaturas                 1:N
      6 periodos_academicos   secciones                   1:N
      7 asignaturas           secciones                   1:N
      8 secciones             componentes_seccion         1:N
      9 secciones             demandas_academicas         1:N
     10 tipos_dedicacion      docentes                    1:N
     11 docentes              disponibilidades_docentes   1:N
     12 periodos_academicos   disponibilidades_docentes   1:N
     13 asignaturas           requisitos_perfil           1:N
     14 docentes              perfiles_docentes           1:N
     15 requisitos_perfil     perfiles_docentes           1:N
     16 periodos_academicos   reglas_carga_lectiva        1:N
     17 tipos_dedicacion      reglas_carga_lectiva        1:N
     18 periodos_academicos   propuestas_carga            1:N
     19 propuestas_carga      versiones_propuesta         1:N
     20 versiones_propuesta   asignaciones                1:N
     21 componentes_seccion   asignaciones                1:N
     22 docentes              asignaciones                1:N
     23 asignaciones          bloques_horarios            1:N
     24 asignaciones          excepciones_asignacion      1:N
     25 versiones_propuesta   revisiones                  1:N
     26 versiones_propuesta   aprobaciones                1:N
     27 usuarios              revisiones                  1:N
     28 usuarios              aprobaciones                1:N
     29 usuarios              auditoria                   1:N
     30 indicadores           cortes_indicadores          1:N
     31 periodos_academicos   cortes_indicadores          1:N

9.1. Relaciones muchos a muchos
Las relaciones muchos a muchos se resuelven mediante entidades
asociativas:
`usuarios` ↔ `roles`: `usuario_roles`.
`roles` ↔ `permisos`: `rol_permisos`.
Si una demanda puede tener varias fuentes: `demanda_fuentes`.
No se deben representar relaciones muchos a muchos mediante columnas con
listas de identificadores.
10. Normalización
El modelo se diseñará, como mínimo, siguiendo los principios de la
tercera forma normal (3FN), salvo excepciones justificadas por
necesidades de consulta o conservación de resultados históricos.
10.1. Primera forma normal (1FN)
Cada atributo debe contener un valor atómico. No se deben guardar varios
roles, docentes, asignaturas o bloques horarios dentro de una misma
columna.
Ejemplo incorrecto:
``` text
usuarios
---------
id_usuario
nombre
roles = "ADMINISTRADOR, OPERADOR, REVISOR"
```
Estructura correcta:
``` text
usuarios
usuario_roles
roles
```
10.2. Segunda forma normal (2FN)
Los atributos no clave deben depender de la totalidad de la clave
primaria. Esta regla es especialmente relevante en tablas con claves
compuestas, como `usuario_roles` y `rol_permisos`.
10.3. Tercera forma normal (3FN)
Los atributos no clave deben depender de la clave primaria y no de otros
atributos no clave.
Por ejemplo, la descripción del tipo de dedicación debe mantenerse en
`tipos_dedicacion`, no repetirse en cada registro de docente.
10.4. Desnormalización controlada
Se permitirá almacenar resultados derivados únicamente cuando exista una
justificación, por ejemplo:
Cortes históricos de indicadores.
Totales congelados de una versión aprobada, si el reporte oficial
requiere preservar exactamente los valores emitidos.
Datos agregados para optimizar consultas, cuando las mediciones
demuestren que es necesario.
Toda desnormalización deberá documentar su fuente, momento de cálculo y
mecanismo de actualización.
11. Reglas de integridad y validaciones
Las siguientes reglas deberán implementarse en el modelo físico y en la
lógica de negocio.
---
Código                  Regla                   Mecanismo principal
---
RI-01                   El correo de usuario no UNIQUE
se repite
RI-02                   El código de docente no UNIQUE
se repite
RI-03                   Una sección no se       UNIQUE compuesto
duplica en la misma  
asignatura y periodo
RI-04                   Una sección se compone  FK y validación
de componentes válidos
RI-05                   Las horas requeridas y  CHECK
asignadas son positivas
RI-06                   La hora final es        CHECK
posterior a la inicial
RI-07                   El día de semana está   CHECK
entre 1 y 7
RI-08                   Las horas mínimas no    CHECK
superan las máximas
RI-09                   No se repite el número  UNIQUE compuesto
de versión dentro de  
una propuesta
RI-10                   Toda asignación         FK
pertenece a una versión
existente
RI-11                   Una versión enviada no  Control de estado y
admite edición          permisos
ordinaria
RI-12                   No se aprueba sin       Validación
revisión previa         transaccional
conforme
RI-13                   Solo una autoridad      Autorización en
autorizada puede        servidor
aprobar
RI-14                   No se duplica la        Regla de cálculo y
cobertura de una misma  validación
hora requerida
RI-15                   Las operaciones         Registro transaccional
críticas generan        de eventos
auditoría
RI-16                   Los datos históricos no Política de borrado
se eliminan por cascada restringida
11.1. Solapamientos horarios
La validación de solapamientos debe evaluar, como mínimo:
Docente.
Versión de propuesta.
Día de la semana.
Hora de inicio y fin.
Vigencia del bloque.
Excepción autorizada, cuando corresponda.
No es suficiente comprobar únicamente que la hora final sea posterior a
la inicial. Debe detectarse la intersección entre intervalos de un mismo
docente dentro de la planificación aplicable.
La validación debe ser segura frente a operaciones concurrentes. El
diseño físico puede implementar restricciones de exclusión con rangos de
PostgreSQL cuando la representación temporal definitiva haya sido
confirmada.
11.2. Doble conteo y cobertura
La cobertura no debe calcularse sumando indiscriminadamente todas las
asignaciones. Debe relacionarse con las horas requeridas por componente
y evitar que dos registros contabilicen la misma necesidad.
La regla debe permitir que el sistema identifique:
Horas requeridas.
Horas asignadas válidas.
Horas pendientes.
Horas duplicadas o excedentes.
Porcentaje de cobertura.
Componentes completos e incompletos.
12. Estrategia de escalabilidad
La escalabilidad se aborda mediante decisiones de diseño que permitan
incrementar el volumen de datos y las funcionalidades sin introducir
complejidad prematura.
12.1. Escalabilidad funcional
Mantener catálogos independientes de las transacciones.
Configurar reglas por periodo y tipo de dedicación.
Evitar valores normativos codificados directamente en el backend.
Mantener separados los procesos de asignación, revisión y
aprobación.
Permitir nuevas categorías de componentes cuando exista una
necesidad institucional validada.
12.2. Escalabilidad de datos
Utilizar claves primarias BIGINT para las entidades principales.
Crear índices sobre claves foráneas y columnas de búsqueda
frecuente.
Paginar consultas de listados.
Evitar consultas que recuperen columnas y relaciones innecesarias.
Utilizar agregaciones para reportes y evaluar vistas materializadas
cuando el volumen lo justifique.
12.3. Escalabilidad histórica
No sobrescribir versiones enviadas o aprobadas.
Conservar dictámenes y decisiones.
Registrar fechas y responsables.
Mantener auditoría de operaciones críticas.
Conservar cortes de indicadores para comparar resultados entre
periodos.
12.4. Escalabilidad operativa
Utilizar migraciones versionadas.
Automatizar copias de seguridad.
Probar periódicamente la restauración.
Separar ambientes de desarrollo, pruebas y producción.
Monitorear consultas lentas, conexiones y crecimiento del
almacenamiento.
12.5. Evolución de infraestructura
Para el MVP se recomienda una instancia PostgreSQL bien configurada. En
caso de crecimiento demostrado, podrán evaluarse:
Réplicas de lectura para consultas intensivas.
Almacenamiento externo para documentos.
Procesamiento asíncrono de exportaciones y reportes.
Particionamiento de tablas históricas de gran volumen.
Vistas materializadas para indicadores de consulta frecuente.
No se recomienda implementar particionamiento, clústeres ni
microservicios desde el inicio sin evidencia de que sean necesarios.
13. Seguridad de la información
La base de datos debe proteger la confidencialidad, integridad y
disponibilidad de la información académica y personal.
13.1. Credenciales
No almacenar contraseñas en texto plano.
Guardar únicamente hashes de contraseña generados con algoritmos
robustos para contraseñas, como Argon2id o bcrypt, mediante una
biblioteca confiable.
No incluir secretos ni credenciales de conexión en el repositorio.
Utilizar variables de entorno o un gestor de secretos.
13.2. Control de acceso
Aplicar el principio de mínimo privilegio.
Separar usuarios de aplicación, migración y administración de base
de datos.
No utilizar el usuario administrador de PostgreSQL desde la
aplicación.
Validar permisos en el backend para cada operación.
Restringir la lectura de información sensible.
13.3. Protección de auditoría
Restringir la modificación y eliminación de eventos de auditoría.
Registrar usuario, fecha, operación y referencia afectada.
Evitar almacenar contraseñas, tokens o información secreta en el
detalle JSONB.
Proteger los registros contra accesos no autorizados.
13.4. Archivos de sustento
Los archivos deben almacenarse en una ubicación protegida. La base de
datos guardará metadatos y referencias controladas, evitando rutas
públicas o accesos directos no autorizados.
14. Índices y optimización de consultas
Los índices deberán responder a consultas reales de la aplicación. No se
recomienda indexar indiscriminadamente todas las columnas.
14.1. Índices iniciales propuestos
---
Tabla                         Columnas                Tipo / finalidad
---
`usuarios`                    `correo`                UNIQUE para
autenticación
`docentes`                    `codigo_docente`        UNIQUE para
identificación
`asignaturas`                 `codigo`                UNIQUE para búsqueda
`secciones`                   `id_periodo`,           Búsqueda por periodo y
`id_asignatura`         asignatura
`disponibilidades_docentes`   `id_docente`,           Consulta de
`id_periodo`,           disponibilidad
`dia_semana`
`asignaciones`                `id_version`,           Carga por docente y
`id_docente`            versión
`asignaciones`                `id_componente`         Consulta por componente
`versiones_propuesta`         `id_propuesta`,         Historial de versiones
`numero_version`
`revisiones`                  `id_version`,           Historial de revisión
`revisado_en`
`aprobaciones`                `id_version`,           Historial de aprobación
`decidido_en`
`auditoria`                   `id_usuario`, `fecha`   Consulta de actividad
`cortes_indicadores`          `id_periodo`,           Reportes por periodo
`id_indicador`
Las restricciones UNIQUE suelen crear sus propios índices. No se deben
duplicar índices equivalentes.
14.2. Criterios de optimización
Analizar consultas con `EXPLAIN (ANALYZE, BUFFERS)` en un entorno de
pruebas.
Evitar consultas N+1 desde el backend.
Seleccionar solo las columnas necesarias.
Utilizar paginación para listados.
Revisar los índices después de observar patrones de uso.
Medir el rendimiento con datos representativos.
15. Respaldo y recuperación
Se recomienda definir una política institucional de respaldo antes del
despliegue productivo.
La propuesta inicial contempla:
Copias de seguridad periódicas de la base de datos.
Conservación protegida de los respaldos.
Cifrado de los respaldos cuando corresponda.
Pruebas documentadas de restauración.
Control de acceso al repositorio de copias.
Definición de RPO y RTO con responsables institucionales.
Una copia de seguridad no se considerará válida únicamente por haberse
generado: debe verificarse mediante pruebas de restauración.
16. Migraciones y control de versiones
La estructura de la base de datos debe evolucionar mediante migraciones
versionadas.
Cada migración debe:
Tener un identificador o versión única.
Describir el cambio realizado.
Poder ejecutarse de manera controlada en cada ambiente.
Incluir restricciones y relaciones necesarias.
Considerar la compatibilidad con los datos existentes.
Contar con un procedimiento de reversión cuando sea viable.
No se recomienda modificar manualmente la estructura de producción sin
registrar el cambio en el sistema de migraciones.
17. Trazabilidad con los requerimientos funcionales
---
Requerimiento                       Tablas principales
---
RF-001 Autenticación                usuarios
RF-002 Autorización                 roles, permisos, usuario_roles,
rol_permisos
RF-003 Administración de usuarios   usuarios, usuario_roles
RF-004 Periodos                     periodos_academicos
RF-005 Asignaturas                  asignaturas, ciclos_academicos
RF-006 Docentes                     docentes, tipos_dedicacion
RF-007 Secciones                    secciones
RF-008 Componentes                  componentes_seccion
RF-009 Demanda                      demandas_academicas,
fuentes_evidencia
RF-010 Secciones incompletas        secciones, componentes_seccion,
demandas_academicas
RF-011 Disponibilidad               disponibilidades_docentes
RF-012 Consulta de disponibilidad   disponibilidades_docentes
RF-013 Perfiles                     requisitos_perfil,
perfiles_docentes
RF-014 Rangos de horas              reglas_carga_lectiva
RF-015 Asignaciones                 asignaciones
RF-016 Cálculo de horas             asignaciones
RF-017 Solapamientos                bloques_horarios, asignaciones,
excepciones_asignacion
RF-018 Disponibilidad compatible    disponibilidades_docentes,
bloques_horarios
RF-019 Perfil docente               requisitos_perfil,
perfiles_docentes
RF-020 Exceso o defecto             reglas_carga_lectiva, asignaciones,
excepciones_asignacion
RF-021 Doble conteo                 componentes_seccion, asignaciones
RF-022 Versiones                    propuestas_carga,
versiones_propuesta
RF-023 Envío a revisión             versiones_propuesta
RF-024 Dictamen                     revisiones
RF-025 Devolución y nueva versión   revisiones, versiones_propuesta
RF-026 Aprobación                   aprobaciones, revisiones
RF-027 Cobertura                    componentes_seccion, asignaciones
RF-028 Carga y alertas              docentes, asignaciones,
disponibilidades_docentes
RF-029 Exportación                  propuestas_carga,
versiones_propuesta y consultas de
reporte
RF-030 Auditoría                    auditoria
RF-031 Datos de evaluación          indicadores, cortes_indicadores
RF-032 Evidencia de indicadores     indicadores, cortes_indicadores
La tabla de trazabilidad vincula los requerimientos con las entidades
que soportan sus datos. La implementación de cada regla requiere además
lógica de negocio, consultas, validaciones y permisos.
18. Decisiones pendientes de validación institucional
Los siguientes puntos deben confirmarse antes de cerrar el modelo
físico:
---
                           N.º Decisión pendiente    Impacto en el modelo
---
                             1 Definición oficial de Cálculo de horas y
                               hora lectiva          cobertura

                             2 Si las horas se       Asignaciones y
                               expresan por semana,  bloques horarios
                               sesión u otra unidad  

                             3 Reglas oficiales de   Componentes de
                               teoría y práctica     sección

                             4 Límites por tipo de   Reglas de carga
                               dedicación            lectiva

                             5 Excepciones           Excepciones de
                               autorizables y        asignación
                               responsables          

                             6 Si la disponibilidad  Disponibilidades y
                               es semanal o por      bloques
                               fecha                 

                             7 Si una demanda admite Relaciones de
                               varias fuentes        evidencia

                             8 Si se conserva        Perfiles docentes
                               historial de perfiles 

                             9 Si se permiten        Revisiones y
                               múltiples revisiones  aprobaciones
                               y aprobaciones        

                            10 Quién revisa y quién  Roles y permisos
                               aprueba formalmente   

                            11 Formato oficial de    Consultas y
                               reportes              exportaciones

                            12 Periodo de            Política de retención
                               conservación de datos 
                               y auditoría           
---
No se deben fijar topes de horas, equivalencias ni atribuciones
institucionales sin una fuente validada.
19. Plan de construcción del modelo físico
Una vez validadas las decisiones anteriores, se recomienda desarrollar
el modelo físico en este orden:
---
Etapa                   Actividad               Entregable
---
1                       Confirmar reglas y      Modelo lógico validado
atributos pendientes
2                       Definir tipos y         Especificación física
dominios PostgreSQL
3                       Crear tablas y claves   Script de estructura
primarias
4                       Crear claves foráneas y Script de integridad
restricciones
5                       Crear índices           Script de optimización
6                       Implementar reglas      Restricciones y lógica
avanzadas de horarios y transaccional
versiones
7                       Crear datos iniciales   Script de datos semilla
de catálogos
8                       Probar integridad y     Informe de pruebas
consultas
9                       Configurar respaldo y   Procedimiento operativo
restauración
10                      Documentar migraciones  Historial de cambios
20. Conclusiones
El modelo conceptual identifica los dominios de seguridad,
estructura académica, demanda, disponibilidad, perfiles, reglas,
asignaciones, propuestas, aprobación, auditoría y evaluación.
El modelo lógico establece las tablas y relaciones necesarias para
soportar el flujo de gestión de carga lectiva de la Facultad de
Medicina Humana.
La separación de propuestas y versiones permite conservar el
historial de planificación y evitar que las modificaciones
posteriores alteren versiones enviadas o aprobadas.
La normalización reduce redundancias y facilita la consistencia de
los datos.
Las claves foráneas, restricciones, transacciones y validaciones del
backend permiten controlar la integridad y las reglas críticas.
La arquitectura propuesta utiliza una única base de datos PostgreSQL
para el MVP, con una estructura modular que permite una evolución
gradual.
La definición final del modelo físico depende de validar las reglas
académicas y administrativas que todavía no están especificadas
formalmente.
Resultado: queda establecido el diseño conceptual y lógico de la
base de datos como fundamento para elaborar el modelo físico y los
scripts de implementación en PostgreSQL.
---
Anexo A. Resumen de tablas propuestas
    N.º Tabla                         Dominio
---
      1 `usuarios`                    Seguridad
      2 `roles`                       Seguridad
      3 `permisos`                    Seguridad
      4 `usuario_roles`               Seguridad
      5 `rol_permisos`                Seguridad
      6 `periodos_academicos`         Catálogos
      7 `ciclos_academicos`           Catálogos
      8 `asignaturas`                 Catálogos
      9 `tipos_dedicacion`            Catálogos
     10 `docentes`                    Catálogos
     11 `secciones`                   Catálogos
     12 `componentes_seccion`         Catálogos
     13 `fuentes_evidencia`           Demanda y evidencias
     14 `demandas_academicas`         Demanda
     15 `disponibilidades_docentes`   Disponibilidad
     16 `requisitos_perfil`           Perfiles
     17 `perfiles_docentes`           Perfiles
     18 `reglas_carga_lectiva`        Reglas
     19 `propuestas_carga`            Propuestas
     20 `versiones_propuesta`         Propuestas
     21 `asignaciones`                Asignaciones
     22 `bloques_horarios`            Asignaciones
     23 `excepciones_asignacion`      Asignaciones
     24 `revisiones`                  Aprobación
     25 `aprobaciones`                Aprobación
     26 `auditoria`                   Control
     27 `indicadores`                 Evaluación
     28 `cortes_indicadores`          Evaluación

Total inicial: 28 tablas. El total puede variar si se incorporan
tablas asociativas adicionales para múltiples fuentes de demanda,
evidencias de perfil o historial de verificaciones.
Anexo B. Glosario
---
Término                             Definición
---
Base de datos relacional            Estructura de almacenamiento
organizada en tablas relacionadas
Entidad                             Objeto del dominio sobre el que se
conserva información
Atributo                            Propiedad de una entidad
Clave primaria                      Identificador único de un registro
Clave foránea                       Campo que referencia una clave de
otra tabla
Cardinalidad                        Cantidad de registros relacionados
entre entidades
Normalización                       Proceso de organización de datos
para reducir redundancia y
anomalías
Integridad referencial              Garantía de coherencia entre
registros relacionados
Migración                           Cambio versionado de la estructura
de la base de datos
Índice                              Estructura que mejora la
recuperación de registros
Auditoría                           Registro de operaciones relevantes
Versión de propuesta                Estado identificable e histórico de
una propuesta de carga
---
Fin del informe.