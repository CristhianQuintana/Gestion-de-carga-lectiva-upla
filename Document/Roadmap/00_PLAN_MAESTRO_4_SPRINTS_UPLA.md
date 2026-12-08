# Plan maestro de desarrollo — Sistema de gestión de carga lectiva docente UPLA

**Proyecto:** Sistema web de gestión de carga lectiva docente  
**Unidad:** Facultad de Medicina Humana – Universidad Peruana Los Andes (UPLA)  
**Duración:** 4 semanas — 4 sprints de una semana  
**Stack de referencia:** React + TypeScript, NestJS + TypeScript, PostgreSQL y Prisma ORM  
**Arquitectura:** monolito modular, principios DDD y arquitectura hexagonal  
**Estado:** planificación propuesta para ejecución y validación institucional

---

## 1. Objetivo de la planificación

Construir y dejar operativo el MVP completo en cuatro semanas. Cada sprint debe producir un incremento integrado, ejecutable y verificable; no se considerará terminado un sprint por haber completado únicamente pantallas o código aislado.

El objetivo funcional de extremo a extremo es:

1. Crear un periodo académico.
2. Registrar docentes, asignaturas, ciclos, secciones y componentes.
3. Registrar y sustentar la demanda académica.
4. Registrar y consultar disponibilidad y perfiles docentes.
5. Configurar rangos y reglas institucionales validadas.
6. Asignar horas lectivas y validar conflictos, perfiles, disponibilidad y cobertura.
7. Crear versiones de propuestas, enviarlas a revisión y preservar su historial.
8. Registrar observaciones, devolver propuestas y generar nuevas versiones.
9. Aprobar o rechazar únicamente versiones que tengan revisión documentada.
10. Consultar reportes, exportar información autorizada y revisar auditoría.

## 2. Distribución de los cuatro sprints

| Sprint | Semana | Enfoque | Resultado demostrable |
|---|---:|---|---|
| 1 | 1 | Fundamentos, acceso, roles y catálogos | Usuarios autenticados y catálogos académicos utilizables |
| 2 | 2 | Demanda, disponibilidad y perfiles | Demanda sustentada y disponibilidad consultable |
| 3 | 3 | Asignación, cálculos y validaciones | Asignaciones consistentes, alertas y cobertura |
| 4 | 4 | Propuestas, revisión, aprobación, reportes y cierre | Flujo completo y MVP validado para piloto |

## 3. Requerimientos cubiertos

- **Sprint 1:** RF-001 a RF-008.
- **Sprint 2:** RF-009 a RF-014.
- **Sprint 3:** RF-015 a RF-021.
- **Sprint 4:** RF-022 a RF-032.

Los RNF-001 a RNF-015 se implementan transversalmente desde el Sprint 1 y se verifican de forma acumulativa. No deben postergarse seguridad, integridad, trazabilidad ni rendimiento hasta la última semana.

## 4. Roles del sistema

| Actor | Facultades principales |
|---|---|
| ACT-01 Administrador | Usuarios, roles y parámetros; no aprueba propuestas por defecto |
| ACT-02 Operador | Catálogos, demanda, disponibilidad documentada, asignaciones y elaboración de propuestas |
| ACT-03 Responsable académico/revisor | Revisa, observa y devuelve propuestas |
| ACT-04 Autoridad aprobadora | Aprueba o rechaza versiones revisadas, según atribución institucional |
| ACT-05 Docente | Consulta su carga y, si se habilita, registra/confirma disponibilidad |
| ACT-06 Consulta institucional/auditor | Consulta reportes, estados y evidencias autorizadas en modo lectura |

La separación entre revisor y aprobador debe validarse con el procedimiento formal de UPLA. No se habilitará una autoridad de aprobación por asumir que el administrador técnico la posee.

## 5. Condiciones para que cuatro semanas sean viables

Esta planificación es una compresión del plan de cinco iteraciones indicado en la especificación base. Para cumplirla se requiere:

- Disponibilidad inmediata de un responsable funcional que resuelva dudas y valide reglas.
- Acceso temprano a datos de prueba, formatos y catálogos institucionales.
- Aprobación de los roles, estados y flujo de revisión/aprobación.
- Un equipo que pueda trabajar en paralelo en frontend, backend y pruebas.
- Congelamiento del alcance MVP durante las cuatro semanas.
- Revisión diaria de bloqueos y demostración al cierre de cada semana.
- Despliegue y ambientes preparados desde la primera semana.

Si estas condiciones no se cumplen, se debe registrar el impacto y renegociar alcance o fecha; no se deben ocultar dependencias.

## 6. Reglas de alcance y decisiones pendientes

No se deben inventar topes normativos, equivalencias de horas, duración de bloques ni reglas institucionales. Los parámetros deben registrar fuente, vigencia y responsable de configuración. Si falta una fuente normativa, el sistema debe mostrar el parámetro como pendiente/no configurado y no presentarlo como regla oficial.

Fuera del MVP: matrícula de estudiantes, pagos, asistencia, notas, aula virtual, optimización automática de horarios, gestión integral de aulas, integración ERP y firma digital certificada.

La asignación será asistida/manual con validaciones automáticas. No se prometerá optimización automática ni generación automática de horarios.

## 7. Definición de terminado global

El MVP se considera terminado solo si:

- Los seis perfiles tienen acceso limitado a sus permisos.
- Todas las operaciones sensibles se autorizan en backend.
- El flujo funcional completo se ejecuta con datos de prueba.
- Los cálculos coinciden con casos de referencia aprobados.
- Las restricciones y excepciones quedan documentadas.
- No se puede editar una versión enviada a revisión ni alterar una versión aprobada.
- Toda revisión y decisión queda auditada.
- Los reportes reflejan la versión congelada correspondiente.
- Las exportaciones respetan los permisos del usuario.
- Se ejecutan pruebas funcionales, de seguridad, integración y regresión.
- Existe respaldo y se ha probado una restauración.
- La instalación y configuración están documentadas.
- Los responsables de UPLA aceptan el piloto.

## 8. Cadencia semanal

- **Día 1:** planificación, refinamiento y confirmación de criterios.
- **Días 2–4:** desarrollo, integración continua y pruebas.
- **Día 5:** estabilización, pruebas de aceptación, demostración y retrospectiva.

Las tareas pueden ejecutarse en paralelo, pero la integración a la rama principal debe ser continua. No se debe acumular la integración hasta el último día.

## 9. Riesgos críticos

| Riesgo | Mitigación |
|---|---|
| Reglas institucionales sin validar | Parámetros configurables y registro de pendientes; aprobación funcional antes de producción |
| Datos de origen incompletos | Plantillas de carga, validaciones y datos de prueba identificados |
| Alcance excesivo | Congelar MVP y controlar cambios mediante priorización |
| Errores de cálculo | Casos de referencia, pruebas unitarias y una única lógica de dominio |
| Escalamiento de privilegios | Autorización en backend por endpoint, recurso y acción |
| Cambios tardíos en aprobación | Validar el flujo institucional en Sprint 1 |
| Retraso de integración | CI desde Sprint 1 y despliegues incrementales |
| Falta de aceptación de usuarios | Demostración semanal y validación temprana |

## 10. Criterio de entrega

La entrega final corresponde a un MVP completo y funcional dentro del alcance especificado, no a un sistema institucional ilimitado. La puesta en producción requiere autorización institucional, revisión de seguridad, configuración de infraestructura y aceptación formal.
