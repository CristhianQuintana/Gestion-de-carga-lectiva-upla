# Sistema de gestión de carga lectiva docente

Facultad de Medicina Humana — Universidad Peruana Los Andes.

Monolito modular: React + TypeScript, NestJS + TypeScript, PostgreSQL y Prisma. Este incremento cubre el **sprint 0** (stack ejecutable) y el **sprint 1** (autenticación, autorización, usuarios y catálogos).

## Requisitos

- Node.js 22 o superior
- Docker, para PostgreSQL local

## Puesta en marcha

```bash
docker compose up -d postgres
copy .env.example backend\.env
cd backend
npm install
npx prisma migrate deploy
npx prisma db seed
npm run start:dev
```

En otra terminal:

```bash
cd frontend
npm install
npm run dev
```

- Interfaz: http://localhost:5173
- API: http://localhost:3000/api/v1
- OpenAPI: http://localhost:3000/api/docs

## Variables de entorno

| Variable | Uso |
|---|---|
| `DATABASE_URL` | Conexión PostgreSQL |
| `FRONTEND_ORIGIN` | Origen permitido por CORS |
| `PORT` | Puerto de la API |
| `SESSION_TTL_MINUTES` | Expiración por inactividad. Valor inicial: 30 |
| `COOKIE_SECURE` | `true` solo con HTTPS |
| `SEED_PASSWORD` | Clave inicial de las cuentas institucionales |
| `SWAGGER_ENABLED` | Publica OpenAPI |
| `VITE_API_URL` | Base del frontend hacia la API **incluyendo** `/api/v1` (local: `/api/v1`; Render: `https://…onrender.com/api/v1`) |

No hay secretos de producción en el repositorio. Cambie `SEED_PASSWORD` antes de cualquier entorno compartido.

## Cuentas institucionales iniciales

Todas usan la clave definida en `SEED_PASSWORD` (valor de ejemplo: `Cambiar.Esta.Clave.2026`). Cámbiela antes de un entorno compartido.

| Correo | Persona | Rol |
|---|---|---|
| ada.quispe@fmh.upla.edu.pe | Ada Quispe | Administradora |
| luis.huaman@fmh.upla.edu.pe | Luis Huamán | Operador de carga lectiva |
| maria.cardenas@fmh.upla.edu.pe | María Cárdenas | Revisor, consulta |
| jorge.palomino@fmh.upla.edu.pe | Jorge Palomino | Aprobador, consulta |
| elena.rojas@fmh.upla.edu.pe | Elena Rojas | Docente: solo panel propio, mi horario, mi disponibilidad y mis asignaciones |
| pedro.salinas@fmh.upla.edu.pe | Pedro Salinas | Auditor, lectura, reportes y trazabilidad |

Contraseña de todas, en el entorno local: `Cambiar.Esta.Clave.2026`.

Para recorrer el circuito: Luis crea y envía la propuesta, María dictamina, Jorge aprueba o rechaza. Ada administra usuarios y no decide. Pedro consulta y exporta, sin modificar. Elena no ve propuestas ni la carga de otros docentes.

## Pruebas

```bash
cd backend
npm test
cd ../frontend
npm test
npm run build
```

## Decisiones de este incremento

- Sesión opaca en cookie `HttpOnly`. El token no se guarda en `localStorage`.
- Autorización en cada endpoint. Ocultar un menú no concede permiso.
- Denegación por defecto: una ruta autenticada sin permiso declarado responde 403.
- CSRF por doble envío (`upla_csrf` + cabecera `X-CSRF-Token`) en operaciones que modifican datos.
- Las contraseñas se guardan con bcrypt. La auditoría no registra claves ni tokens.
- Los catálogos se desactivan; no se borran físicamente.
- Las horas de teoría y práctica de la asignatura describen la malla. Las horas exigibles de una sección viven en `componentes_seccion`.
- `ciclos_academicos.estado` permite desactivar un ciclo sin borrarlo. El diseño lógico no traía ese campo y el sprint exige conservar historial.
- No se inventan topes de horas. Una regla sin fuente normativa permanece pendiente y no autoriza ni bloquea la carga.
- La ausencia de franjas se muestra como disponibilidad no documentada.
- Las horas de una asignación las calcula el servidor a partir del componente. El navegador no puede fijarlas.
- La cobertura no suma dos veces la misma hora requerida.
- Una propuesta nace en borrador y se congela al enviarla. No se edita una versión enviada, revisada, aprobada o rechazada.
- Aprobar o rechazar exige la versión exacta con dictamen conforme. El aprobador sale de la sesión; el navegador no envía `estado` ni `aprobadorId`.
- Operador, revisor y administrador no deciden. El administrador tampoco exporta reportes.
- Los reportes leen la instantánea de la versión elegida.
- Si un indicador tiene denominador cero, el valor es `N/A` y se explica el motivo. Pretest y postest se guardan por separado.
- El flujo de nombres de estado queda sujeto a la validación institucional. Completar estas pruebas no declara conformidad normativa.

## Respaldo y restauración

Con PostgreSQL del Compose en marcha:

```bash
docker exec upla-postgres pg_dump -U upla -d upla_carga -Fc -f /tmp/upla_carga.dump
docker exec upla-postgres psql -U upla -d postgres -c "DROP DATABASE IF EXISTS upla_carga_restore"
docker exec upla-postgres psql -U upla -d postgres -c "CREATE DATABASE upla_carga_restore"
docker exec upla-postgres pg_restore -U upla -d upla_carga_restore /tmp/upla_carga.dump
```

La base `upla_carga` no se modifica. `upla_carga_restore` sirve para comprobar que el respaldo abre.

## Despliegue con contenedores

```bash
docker compose up --build
```

La interfaz queda en http://localhost:8080 y Nginx reenvía `/api` a la API. El procedimiento temporal en Render está descrito en `Document/Diseño/informe de despliegue.md`: sitio estático desde `frontend/` y servicio web desde `backend/`.
