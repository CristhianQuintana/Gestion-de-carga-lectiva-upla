# Informe de Sprint 2 — Demanda académica, disponibilidad y perfiles docentes

**Proyecto:** Sistema web de gestión de carga lectiva docente — Facultad de Medicina Humana, UPLA  
**Duración:** Semana 2 (5 días hábiles)  
**Sprint:** 2 de 4  
**Enfoque:** registro sustentado de demanda, disponibilidad, perfiles y reglas configurables

---

## 1. Objetivo del sprint

Completar la información académica necesaria para realizar asignaciones: registrar la demanda por asignatura y sección, documentar disponibilidad docente, gestionar perfiles y configurar rangos de horas con fuente y vigencia.

Al cierre del sprint, el operador debe poder identificar qué secciones tienen demanda completa o incompleta y consultar la disponibilidad documentada de cada docente para un periodo.

## 2. Alcance funcional

| ID | Requerimiento | Resultado esperado |
|---|---|---|
| RF-009 | Registrar demanda estimada/documentada | Demanda asociada a asignatura/sección, fecha y fuente |
| RF-010 | Identificar secciones incompletas | Listado de secciones con horas definidas o pendientes |
| RF-011 | Registrar disponibilidad | Franjas por docente y periodo con vigencia y sustento |
| RF-012 | Consultar disponibilidad | Filtros por docente, periodo, día y hora |
| RF-013 | Gestionar perfiles y evidencias | Requisitos de asignatura y evidencia docente |
| RF-014 | Configurar rangos de horas | Rangos por dedicación y periodo, sin valores institucionales inventados |

## 3. Actividades técnicas

### 3.1 Backend

1. Crear módulos `demanda_academica`, `disponibilidad_docente`, `perfiles_docentes` y `reglas_carga`.
2. Definir entidades y relaciones con periodos, asignaturas, secciones, componentes y docentes.
3. Registrar demanda estimada o documentada con fuente, fecha, responsable y estado de validación.
4. Implementar validación de horas requeridas y consistencia entre sección y componentes.
5. Registrar franjas de disponibilidad con día, hora inicial/final, periodo, vigencia y fuente.
6. Validar intervalos inválidos y detectar solapamientos.
7. Implementar filtros de consulta.
8. Registrar requisitos de perfil por asignatura y evidencias de cumplimiento docente.
9. Configurar rangos de horas por régimen/dedicación y periodo con fuente normativa, vigencia y estado.
10. Implementar estados explícitos para información pendiente, documentada y validada.

### 3.2 Frontend

1. Pantalla de registro de demanda por periodo, asignatura y sección.
2. Formulario para adjuntar o registrar la referencia del sustento.
3. Panel de secciones completas, incompletas y sin sustento.
4. Pantalla de disponibilidad por docente y periodo.
5. Vista de calendario/franjas y filtros.
6. Pantalla de perfiles, requisitos y evidencias.
7. Formulario de reglas y rangos de horas.
8. Indicadores visibles de información faltante y vigencia vencida.
9. Mensajes que distingan “no documentada” de “disponible”.

### 3.3 Base de datos

Agregar, según el modelo lógico aprobado:

- `demandas_academicas`
- `fuentes_demanda`
- `disponibilidades_docentes`
- `perfiles_asignatura`
- `requisitos_perfil`
- `evidencias_docentes`
- `reglas_carga_lectiva`
- `fuentes_normativas` o entidad equivalente

Cada regla parametrizada debe incluir fuente, fecha de vigencia, estado y responsable de registro. No guardar límites como constantes dispersas en el código.

## 4. Plan diario

| Día | Actividades | Evidencia |
|---|---|---|
| 1 | Refinar modelo de demanda y fuentes; migraciones y endpoints | Demanda persistida con sustento |
| 2 | Formularios de demanda y control de integridad | Secciones completas/incompletas |
| 3 | Disponibilidad docente, intervalos y filtros | Consulta de franjas por docente |
| 4 | Perfiles, requisitos, evidencias y reglas configurables | Perfil y rangos consultables |
| 5 | Integración, pruebas de consistencia y demostración | Flujo de demanda y disponibilidad validado |

## 5. Reglas de negocio

- La demanda debe asociarse a un periodo y a una sección válidos.
- Una demanda sin horas o sin fuente debe marcarse como no sustentada.
- Una sección incompleta no debe presentarse como lista para asignación.
- La ausencia de disponibilidad registrada significa **“no documentada”**, no “disponible”.
- Las franjas deben tener intervalos válidos y periodo vigente.
- Los solapamientos deben advertirse y quedar sujetos a la regla funcional aprobada.
- Los requisitos de perfil deben estar vinculados a una asignatura o componente aplicable.
- La evidencia debe permitir identificar su origen y vigencia.
- Los rangos de horas no deben tener valores normativos predeterminados inventados.
- Si no existe fuente normativa validada, la regla debe quedar como pendiente y no bloquear o aprobar automáticamente con un valor ficticio.

## 6. Seguridad y privacidad

- Solo ACT-02 y los perfiles autorizados pueden registrar o modificar demanda.
- ACT-05 solo podrá registrar disponibilidad propia si la institución habilita expresamente esa función.
- La consulta de disponibilidad debe respetar el ámbito de datos permitido.
- Validar propiedad y permisos de cada evidencia/documento.
- Restringir extensiones, tamaño y tipo de archivo si se habilitan adjuntos.
- Almacenar archivos fuera del directorio público y servirlos mediante autorización.
- No exponer datos personales innecesarios en listados o exportaciones.
- Auditar creación, modificación y desactivación de demanda, disponibilidad y reglas.
- Validar en servidor todas las fechas, intervalos, relaciones e identificadores.

## 7. Pruebas del sprint

### 7.1 Demanda

- Crear demanda con fuente válida.
- Intentar crear demanda sin periodo, sección u horas.
- Registrar demanda sin sustento y verificar estado “no sustentada”.
- Detectar sección sin componentes u horas requeridas.
- Verificar que la demanda se consulte por periodo y asignatura.

### 7.2 Disponibilidad

- Registrar franja válida.
- Rechazar hora final anterior o igual a la inicial.
- Detectar intervalos superpuestos según política definida.
- Consultar por docente, periodo, día y rango horario.
- Verificar que la ausencia de datos se muestre como “no documentada”.

### 7.3 Perfiles y reglas

- Registrar requisito de perfil.
- Registrar evidencia y su vigencia.
- Consultar compatibilidad docente/requisito.
- Configurar rango con fuente y periodo.
- Intentar guardar un límite sin fuente y verificar que no se marque como norma validada.

### 7.4 Autorización

- Usuario no autorizado intenta modificar demanda.
- Docente intenta consultar información de otro docente fuera de su ámbito.
- Auditor intenta registrar o modificar información.
- Manipulación de identificadores de recursos no debe permitir acceso horizontal.

## 8. Entregables

1. Módulo de demanda académica.
2. Módulo de disponibilidad docente.
3. Módulo de perfiles y evidencias.
4. Módulo de reglas/rangos configurables.
5. Migraciones y relaciones de base de datos.
6. Formularios, filtros e indicadores de integridad.
7. Pruebas unitarias e integración.
8. Evidencias de pruebas y demostración.

## 9. Criterios de aceptación

- La demanda se registra por periodo, asignatura y sección con fuente y fecha.
- El sistema distingue demanda completa, incompleta y no sustentada.
- La disponibilidad se registra y consulta por docente y periodo.
- El sistema no interpreta ausencia de disponibilidad como disponibilidad positiva.
- Los perfiles permiten registrar requisitos y evidencias.
- Los rangos de horas son configurables y trazables a una fuente.
- Los permisos se aplican en backend.
- Los datos quedan persistidos y relacionados correctamente.
- Las pruebas de intervalos, fuentes y permisos pasan.

## 10. Dependencias y validaciones institucionales

- Formato oficial de demanda y fuente aceptada.
- Definición de disponibilidad y franjas horarias.
- Requisitos de perfil por asignatura.
- Tipos de dedicación docente.
- Topes/rangos y fuente normativa vigente.
- Determinar si el docente registrará disponibilidad directamente o solo el operador.

## 11. Riesgos y mitigación

| Riesgo | Mitigación |
|---|---|
| No se dispone de sustento de demanda | Estado explícito no sustentado y reporte de pendientes |
| Reglas de horas no confirmadas | Parametrización con fuente y vigencia |
| Interpretación errónea de disponibilidad | Diferenciar ausencia de datos de disponibilidad |
| Adjuntos inseguros | Validación, almacenamiento privado y autorización |
| Cambios en el formato de demanda | Separar modelo de dominio de la presentación |

## 12. Definición de terminado

El sprint termina cuando la demanda y disponibilidad se registran, consultan y validan en el entorno integrado; los estados de información faltante son correctos; las reglas están trazadas a fuentes y las pruebas críticas pasan.
