# Matriz de revisión — Paginación de listados (§23)

Sistema: Gestión de Carga Lectiva Docente — UPLA FMH  
Fecha: 2026-11-08  
Componente UI uniforme: `Paginacion` (`frontend/src/shared/components/ui.tsx`)  
Hooks: `useListaPaginada` (servidor), `usePaginacionLocal` (cliente)

| Módulo | Apartado | Listado | Tipo | Endpoint | Estado |
|--------|----------|---------|------|----------|--------|
| Padrón docente | Docentes | Docentes registrados | Servidor | `GET /api/v1/docentes?page&pageSize&q` | Completo |
| Catálogo maestro | Asignaturas | Asignaturas | Servidor | `GET /api/v1/asignaturas?page&pageSize&q` | Completo |
| Catálogo maestro | Ciclos | Ciclos | Servidor | `GET /api/v1/ciclos?page&pageSize&q` | Completo |
| Catálogo maestro | Secciones | Secciones | Servidor | `GET /api/v1/secciones?page&pageSize&q` | Completo |
| Catálogo maestro | Componentes | Componentes | Servidor | `GET /api/v1/componentes?page&pageSize` | Completo |
| Periodos académicos | Periodos | Periodos registrados | Servidor | `GET /api/v1/periodos?page&pageSize&q` | Completo |
| Demanda académica | Situación | Secciones / demanda | Cliente* | `GET /api/v1/demandas/situacion` | Completo (UI) |
| Disponibilidad | Franjas | Disponibilidades | Servidor | `GET /api/v1/disponibilidades?page&pageSize` | Completo |
| Disponibilidad | Cobertura | Resumen por docente | Cliente* | `GET /api/v1/disponibilidades/cobertura` | Completo (UI) |
| Perfiles docentes | Requisitos | Requisitos | Cliente* | `GET /api/v1/requisitos-perfil` | Completo (UI) |
| Perfiles docentes | Verificaciones | Perfiles | Cliente* | `GET /api/v1/perfiles-docentes` | Completo (UI) |
| Rangos de carga | Reglas | Reglas registradas | Cliente* | `GET /api/v1/reglas-carga` | Completo (UI) |
| Asignación de carga | Asignaciones | Asignaciones | Servidor | `GET /api/v1/asignaciones?page&pageSize` | Completo |
| Propuestas | Lista | Propuestas | Servidor | `GET /api/v1/propuestas?page&pageSize` | Completo |
| Reportes | Cobertura | Filas de cobertura | Cliente* | `GET /api/v1/reportes/cobertura` | Completo (UI) |
| Reportes | Carga | Resumen por docente | Cliente* | `GET /api/v1/reportes/carga-docente` | Completo (UI) |
| Evaluación | Indicadores | Tablas fijas de indicadores | N/A | `GET /api/v1/evaluacion/indicadores` | Exento (catálogo estático pequeño) |
| Auditoría | Eventos | Eventos de auditoría | Servidor | `GET /api/v1/auditoria?page&pageSize&q` | Completo |
| Usuarios y roles | Usuarios | Cuentas | Servidor | `GET /api/v1/usuarios?page&pageSize&q` | Completo |

\*Cliente: el endpoint aún no expone `page`/`pageSize`/`meta`; la UI pagina el conjunto autorizado ya recibido. Pendiente de evolución a servidor cuando el volumen lo justifique.

## Comportamiento uniforme verificado

- Tamaños: 10 / 20 / 50; valor inicial 10.
- Texto: “Mostrando X–Y de Z”.
- Anterior / página / siguiente con deshabilitado en extremos.
- Al cambiar búsqueda o filtros se regresa a la página 1 (donde aplica).
- Selectores estáticos (días, estados, roles fijos) sin paginar.

## Login (observación aparte)

- Fondo izquierdo: imagen `frontend/public/login-fondo-medicina.png` con overlay azul institucional.
- Logo UPLA en chip blanco (sin `brightness-0 invert`) para contraste legible.
