# Informe de Sprint 3 — Asignación de carga, cálculos y validaciones

**Proyecto:** Sistema web de gestión de carga lectiva docente — Facultad de Medicina Humana, UPLA  
**Duración:** Semana 3 (5 días hábiles)  
**Sprint:** 3 de 4  
**Enfoque:** asignaciones asistidas, cálculo de horas, detección de conflictos y cobertura

---

## 1. Objetivo del sprint

Implementar el núcleo de negocio del sistema: asignar docentes a componentes de secciones y calcular las horas correspondientes, validando disponibilidad, perfil, límites configurados, solapamientos y cobertura.

Al cierre del sprint, el operador debe poder construir una asignación consistente y consultar alertas antes de generar una propuesta formal en el Sprint 4.

## 2. Alcance funcional

| ID | Requerimiento | Resultado esperado |
|---|---|---|
| RF-015 | Crear asignaciones | Vincular docente con componente de sección y periodo |
| RF-016 | Calcular horas | Totales por docente, componente y periodo |
| RF-017 | Detectar solapamientos | Advertir/bloquear conflictos según excepciones autorizadas |
| RF-018 | Validar disponibilidad | Señalar incompatibilidades con franjas documentadas |
| RF-019 | Validar perfil | Comprobar requisitos cuando sean aplicables |
| RF-020 | Alertar exceso/defecto | Comparar contra rangos configurados y registrar excepciones |
| RF-021 | Evitar doble contabilización | No contar dos veces una misma hora requerida en cobertura |

## 3. Actividades técnicas

### 3.1 Dominio y backend

1. Diseñar el agregado/servicio de asignación.
2. Implementar creación, consulta, actualización y desactivación controlada de asignaciones.
3. Validar periodo, sección, componente y docente.
4. Centralizar el cálculo de horas en un servicio de dominio reutilizable.
5. Calcular totales por docente, periodo, asignatura y tipo de componente.
6. Implementar detección de solapamientos de horario.
7. Validar disponibilidad documentada.
8. Validar requisitos del perfil docente y evidencias vigentes.
9. Comparar carga con rangos configurados.
10. Registrar excepciones con motivo, fuente y autorización.
11. Calcular cobertura sin duplicar horas requeridas.
12. Ejecutar operaciones críticas dentro de transacciones.
13. Evitar condiciones de carrera y asignaciones duplicadas mediante restricciones y control transaccional.

### 3.2 Frontend

1. Crear pantalla de asignación por periodo, asignatura y sección.
2. Permitir seleccionar componente y docente.
3. Mostrar demanda y horas requeridas.
4. Mostrar disponibilidad y perfil documentados.
5. Mostrar cálculo de horas y totales actualizados.
6. Presentar alertas clasificadas: bloqueo, advertencia y pendiente.
7. Permitir justificar una excepción solo a perfiles autorizados.
8. Mostrar cobertura por sección y horas.
9. Incluir filtros por docente, asignatura, sección y periodo.
10. Evitar que el usuario pueda editar directamente resultados calculados.

### 3.3 Base de datos

Entidades previstas:

- `asignaciones_carga`
- `excepciones_asignacion`
- `validaciones_asignacion` o registro equivalente
- Relaciones con `periodos_academicos`, `docentes`, `secciones`, `componentes_seccion`, demanda, disponibilidad y perfiles.

Las asignaciones deben conservar referencias a los datos que sustentan su validación. Los cálculos deben ser reproducibles y no depender de valores enviados desde el navegador.

## 4. Reglas de negocio

- No se crea una asignación si faltan periodo, sección, componente o docente válidos.
- El componente debe pertenecer a la sección y periodo correspondientes.
- Las horas asignadas se calculan en el servidor.
- No se permite contabilizar dos veces una misma hora requerida.
- Un solapamiento no exceptuado bloquea la confirmación.
- La compatibilidad con disponibilidad se evalúa usando datos documentados.
- El cumplimiento de perfil se valida cuando existan requisitos aplicables y evidencias.
- Los excesos/defectos se comparan con rangos configurados y vigentes.
- Una excepción requiere motivo y autorización conforme a la política aprobada.
- No se convierten automáticamente advertencias en aprobaciones.
- La cobertura se calcula con una definición única compartida por pantallas y reportes.

## 5. Diseño del flujo de validación

Orden recomendado al guardar una asignación:

1. Autenticar al usuario y verificar permiso.
2. Validar que el periodo esté habilitado.
3. Verificar existencia y relación de docente, sección y componente.
4. Verificar que el componente tenga demanda válida.
5. Calcular horas requeridas y asignadas en backend.
6. Consultar disponibilidad vigente.
7. Detectar solapamientos.
8. Evaluar requisitos del perfil.
9. Evaluar rango de carga y excepciones.
10. Calcular impacto en cobertura.
11. Persistir en transacción si se cumplen las reglas bloqueantes.
12. Registrar auditoría y resultado de validación.

## 6. Plan diario

| Día | Actividades | Evidencia |
|---|---|---|
| 1 | Modelo de asignaciones y reglas de dominio | Entidades y migraciones |
| 2 | Endpoints de asignación y cálculo de horas | Totales calculados en backend |
| 3 | Solapamientos, disponibilidad y perfil | Validaciones ejecutables |
| 4 | Rangos, excepciones y cobertura | Alertas y cobertura coherente |
| 5 | Integración, pruebas de casos límite y demo | Asignación completa validada |

## 7. Pruebas del sprint

### 7.1 Cálculos

- Asignar un componente con horas conocidas y comparar resultado.
- Verificar totales por docente y periodo.
- Verificar separación entre teoría y práctica.
- Verificar que una asignación duplicada no incremente cobertura.
- Verificar resultados con datos incompletos.

### 7.2 Conflictos y compatibilidad

- Dos asignaciones del mismo docente con horario superpuesto.
- Asignación fuera de disponibilidad documentada.
- Docente sin evidencia requerida.
- Evidencia vencida.
- Carga inferior, dentro y superior al rango configurado.
- Excepción autorizada y excepción sin autorización.

### 7.3 Integridad y concurrencia

- Dos usuarios intentan asignar simultáneamente el mismo componente.
- Dos solicitudes intentan crear la misma asignación.
- Error durante una transacción: no debe quedar persistencia parcial.
- Cambiar horas desde DevTools: el servidor debe recalcular.
- Cambiar `docente_id`, `periodo_id` o `horas` en la petición: validar relaciones y permisos.
- Consultar asignaciones de otro ámbito: denegar si no existe permiso.

### 7.4 Regresión

- Repetir pruebas de login, roles y catálogos.
- Verificar que la demanda y disponibilidad anteriores sigan consistentes.
- Ejecutar pruebas unitarias del servicio de cálculo y de cobertura.

## 8. Entregables

1. Módulo de asignación de carga.
2. Servicio centralizado de cálculo de horas.
3. Validación de solapamientos.
4. Validación de disponibilidad y perfil.
5. Validación de rangos y gestión de excepciones.
6. Cálculo de cobertura.
7. Interfaz de asignación y panel de alertas.
8. Pruebas unitarias, integración y concurrencia.
9. Evidencias de demostración.

## 9. Criterios de aceptación

- El operador crea asignaciones solo con entidades válidas.
- Las horas se calculan en backend y coinciden con casos de referencia.
- Se detectan solapamientos y se bloquean cuando corresponda.
- Se comprueba disponibilidad documentada.
- Se comprueban perfiles y evidencias aplicables.
- Se generan alertas frente a rangos configurados.
- Las excepciones quedan justificadas y autorizadas.
- La cobertura no duplica horas requeridas.
- Las operaciones críticas mantienen integridad ante concurrencia y errores.
- Las pruebas de cálculo y reglas de negocio pasan.

## 10. Dependencias y decisiones pendientes

- Definición institucional de hora lectiva.
- Equivalencias entre teoría y práctica.
- Estructura de bloques y horarios.
- Criterios oficiales de cobertura.
- Topes y rangos por dedicación.
- Excepciones permitidas y autoridades que las autorizan.
- Casos de referencia aprobados para verificar cálculos.

## 11. Riesgos y mitigación

| Riesgo | Mitigación |
|---|---|
| Fórmula de horas no validada | No codificar reglas definitivas sin casos de referencia |
| Conflictos de horario mal definidos | Confirmar calendario y granularidad institucional |
| Cálculo duplicado en frontend/backend | Mantener cálculo oficial exclusivamente en backend |
| Actualizaciones simultáneas | Transacciones, restricciones e idempotencia cuando aplique |
| Excepciones sin trazabilidad | Motivo, actor, fecha y autorización obligatorios |

## 12. Definición de terminado

El sprint se considera terminado cuando un operador puede crear asignaciones, consultar cálculos y alertas, y el sistema demuestra con pruebas que las reglas de integridad, disponibilidad, perfil, solapamiento y cobertura se cumplen.
