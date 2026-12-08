INFORME TÉCNICO DE DESPLIEGUE
Sistema web de gestión de carga lectiva docente --- Universidad Peruana Los Andes (UPLA)
Versión: 1.0  
Fecha: 05 de noviembre de 2026  
Plataforma de despliegue temporal: Render  
Repositorio: Un único repositorio GitHub (monorepo)  
Componentes: React + TypeScript, NestJS + TypeScript, Prisma ORM y
PostgreSQL
---
1. Resumen ejecutivo
Se propone desplegar temporalmente el Sistema web de gestión de carga
lectiva docente de la UPLA en Render para realizar pruebas técnicas,
validación funcional y revisión por parte de los responsables del
proyecto. Una vez que la institución confirme que el sistema cumple los
criterios de aceptación, se migrarán la aplicación y la base de datos al
servidor institucional.
La solución se alojará como tres servicios independientes:
Frontend: Render Static Site, construido desde la carpeta
`frontend/` del repositorio.
Backend: Render Web Service, construido desde la carpeta
`backend/`.
Base de datos: Render PostgreSQL, servicio administrado e
independiente del repositorio.
Los tres componentes pueden gestionarse desde un único repositorio
GitHub. El frontend y el backend tendrán despliegues independientes;
PostgreSQL no se despliega desde el código fuente, sino que se crea como
una instancia administrada en Render. El backend se conectará a
PostgreSQL mediante una variable de entorno `DATABASE_URL`,
preferentemente usando la dirección interna de Render cuando los
servicios estén en la misma región y la configuración del plan lo
permita.
Alcance de esta etapa: validación en Render, no operación
institucional definitiva. Se recomienda utilizar datos ficticios o
anonimizados y no incorporar información personal o académica real sin
autorización institucional y sin controles de seguridad, respaldo y
disponibilidad aprobados.
---
2. Objetivos
2.1 Objetivo general
Establecer el procedimiento técnico para desplegar temporalmente el
frontend, backend y base de datos PostgreSQL del sistema UPLA en Render,
manteniendo los componentes desacoplados y facilitando su posterior
migración al servidor institucional.
2.2 Objetivos específicos
Publicar el frontend React como sitio estático.
Publicar la API NestJS como servicio web.
Crear una instancia administrada de PostgreSQL.
Conectar NestJS con PostgreSQL mediante Prisma ORM.
Configurar variables de entorno sin exponer secretos en GitHub.
Definir migraciones de base de datos controladas.
Establecer pruebas de funcionamiento posteriores al despliegue.
Documentar el procedimiento de exportación y migración hacia la
infraestructura de UPLA.
---
3. Alcance y exclusiones
3.1 Incluido
Un repositorio GitHub con las carpetas `frontend/` y `backend/`.
Despliegue del frontend en Render Static Site.
Despliegue del backend en Render Web Service.
PostgreSQL administrado en Render.
Configuración de dominios y HTTPS según las capacidades de Render.
Configuración de variables de entorno.
Migraciones Prisma.
Pruebas de conectividad, autenticación, autorización y operaciones
de datos.
Copia lógica de la base de datos para la migración posterior.
3.2 No incluido
Despliegue definitivo en el servidor institucional.
Configuración de Kubernetes o de un clúster de contenedores.
Alta disponibilidad multi-región.
Integraciones institucionales no confirmadas.
Migración automática de datos desde otros sistemas.
Firma digital certificada.
Garantía de cumplimiento normativo institucional por el solo hecho
de alojar el sistema en Render.
---
4. Arquitectura propuesta
4.1 Vista lógica
``` text
                         USUARIO
                            |
                         HTTPS
                            |
                            v
                +-----------------------+
                | Render Static Site    |
                | React + TypeScript    |
                | frontend/             |
                +-----------------------+
                            |
                     HTTPS / REST API
                            |
                            v
                +-----------------------+
                | Render Web Service    |
                | NestJS + TypeScript   |
                | Prisma ORM            |
                | backend/              |
                +-----------------------+
                            |
                 DATABASE_URL (interna)
                            |
                            v
                +-----------------------+
                | Render PostgreSQL     |
                | Base de datos UPLA    |
                +-----------------------+
```
4.2 Separación de responsabilidades
---
Componente              Servicio Render         Responsabilidad
---
Frontend                Static Site             Entregar la interfaz
web React compilada.
Backend                 Web Service             Ejecutar la API, reglas
de negocio,
autenticación y
autorización.
Base de datos           PostgreSQL              Persistir usuarios,
catálogos, demanda,
disponibilidad,
asignaciones,
versiones, aprobaciones
y auditoría.
La base de datos no debe exponerse directamente al navegador. Todas las
operaciones de negocio y acceso a datos deben pasar por el backend.
4.3 ¿Es obligatorio utilizar Docker?
No. Para esta arquitectura inicial:
React puede publicarse como Static Site sin un contenedor
administrado por el equipo.
NestJS puede desplegarse usando el entorno Node.js de Render o
mediante Docker.
PostgreSQL puede utilizarse como servicio administrado de Render.
Docker es opcional para el despliegue en Render. Puede incorporarse si
el equipo necesita reproducir exactamente el entorno de ejecución o
mantener una estrategia de despliegue basada en imágenes. No es
necesario crear un contenedor PostgreSQL propio para utilizar Render
PostgreSQL.
---
5. Organización del repositorio GitHub
5.1 Estructura recomendada
``` text
sistema-carga-lectiva-upla/
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.ts
│   └── tsconfig.json
│
├── backend/
│   ├── src/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── migrations/
│   ├── test/
│   ├── package.json
│   ├── package-lock.json
│   ├── nest-cli.json
│   └── tsconfig.json
│
├── docs/
│   └── despliegue/
│
├── .gitignore
└── README.md
```
La estructura es una referencia. Antes de configurar Render debe
verificarse la estructura real, los nombres de scripts, la versión de
Node.js y la ubicación del esquema Prisma.
5.2 Archivos que deben estar versionados
Código fuente del frontend y backend.
Archivos `package.json` y archivos de bloqueo (`package-lock.json`,
`pnpm-lock.yaml` o equivalente).
Esquema Prisma.
Directorio de migraciones Prisma.
Configuración no secreta necesaria para construir el proyecto.
Documentación de instalación y despliegue.
5.3 Archivos y datos que no deben subirse
`.env`, `.env.production` y archivos que contengan secretos.
Contraseñas, tokens, claves privadas y credenciales de base de
datos.
Copias de seguridad con información personal o institucional.
Archivos de configuración local que contengan secretos.
Directorios generados como `node_modules/`, `dist/`, `.next/` y
registros locales, según el stack utilizado.
Ejemplo de `.gitignore`:
``` gitignore
node_modules/
dist/
build/
.next/
coverage/
.env
.env.*
!.env.example
*.log
.DS_Store
```
El archivo `.env.example` debe contener únicamente nombres de variables
y valores ficticios o vacíos, nunca secretos reales.
---
6. Preparación previa al despliegue
Antes de crear servicios en Render, el equipo debe comprobar:
6.1 Frontend
El proyecto compila localmente sin errores.
La URL de la API se obtiene de una variable de entorno de
compilación.
No existen credenciales de backend o base de datos en el código del
navegador.
Las rutas del frontend funcionan al recargar una página.
Se ha definido el comportamiento de sesión y expiración.
Se ha identificado si se utilizarán cookies o tokens y se ha
revisado su seguridad.
Para Vite, una variable pública suele tener el prefijo `VITE_`, por
ejemplo:
``` env
VITE_API_BASE_URL=https://api-dominio-configurado
```
Las variables `VITE_*` quedan incorporadas al bundle del frontend y son
visibles para el usuario. Por tanto, nunca deben contener secretos.
6.2 Backend
La aplicación inicia localmente con el comando de producción.
NestJS escucha en el puerto proporcionado por Render.
El servidor escucha en `0.0.0.0`.
La conexión Prisma funciona con PostgreSQL.
Existe un endpoint de salud, por ejemplo `GET /health`.
CORS permite únicamente los orígenes frontend autorizados.
Los errores no exponen trazas, contraseñas ni datos internos.
La autorización se aplica en backend por endpoint, acción y ámbito
del recurso.
El puerto debe leerse desde `process.env.PORT`, con un valor local
alternativo para desarrollo. Ejemplo conceptual:
``` typescript
const port = Number(process.env.PORT) || 3000;
await app.listen(port, '0.0.0.0');
```
Adaptar el código al `main.ts` real del proyecto. No fijar un puerto de
producción que ignore la variable `PORT`.
6.3 Prisma y PostgreSQL
`schema.prisma` corresponde al motor PostgreSQL.
Las migraciones existentes están versionadas en
`backend/prisma/migrations/`.
El esquema y las migraciones fueron probados en una base de datos de
desarrollo.
Se ha identificado el comando de generación del cliente Prisma.
No se utilizará `prisma db push` como procedimiento habitual de
despliegue productivo.
Para entornos de despliegue se recomienda aplicar migraciones
versionadas con:
``` bash
npx prisma migrate deploy
```
El comando exacto de generación del cliente puede variar según la
versión de Prisma y la configuración del proyecto. Debe verificarse en
`package.json` y en la documentación de la versión instalada.
---
7. Creación y configuración de los servicios en Render
7.1 Crear la base PostgreSQL
Ingresar a Render y crear un recurso de tipo PostgreSQL.
Asignar un nombre identificable, por ejemplo `upla-postgres`.
Seleccionar la región que se utilizará para el backend.
Seleccionar el plan adecuado para la etapa de pruebas.
Definir el nombre de la base de datos y el usuario, si el formulario
lo permite.
Crear la instancia y esperar a que su estado sea operativo.
Consultar los datos de conexión desde el panel de Render.
Reservar la URL interna para la conexión desde el backend cuando sea
aplicable.
Guardar las credenciales únicamente en un gestor seguro o en las
variables de entorno de Render.
Importante: no compartir la URL de conexión en capturas públicas,
repositorios, documentación abierta ni mensajes. La URL contiene
credenciales.
7.2 Crear el backend como Web Service
Crear un recurso `Web Service`.
Conectar la cuenta de GitHub y seleccionar el repositorio del
sistema UPLA.
Configurar la rama que se utilizará para despliegue.
Establecer `backend` como Root Directory.
Seleccionar el entorno Node.js o Docker, según la estrategia
elegida.
Configurar los comandos de instalación, compilación y ejecución a
partir de los scripts reales del proyecto.
Añadir las variables de entorno.
Crear el servicio y revisar los logs de compilación y ejecución.
No copiar comandos genéricos sin revisar antes el `package.json`. Una
configuración típica de NestJS podría utilizar scripts equivalentes a
`build` y `start:prod`, pero los nombres deben coincidir con los
existentes.
7.3 Crear el frontend como Static Site
Crear un recurso `Static Site`.
Seleccionar el mismo repositorio GitHub.
Establecer `frontend` como Root Directory.
Configurar el comando de instalación y compilación.
Definir el directorio de publicación, habitualmente `dist` para
Vite.
Añadir la variable pública de URL de API.
Crear el sitio y validar que carga correctamente.
Ejemplo habitual para Vite:
``` text
Build Command: npm ci && npm run build
Publish Directory: dist
```
Estos comandos aplican si el proyecto usa npm, dispone de
`package-lock.json` y genera el directorio `dist`. Si utiliza pnpm,
Yarn, Next.js u otra configuración, deben adaptarse.
7.4 Vincular el repositorio único con dos servicios
El frontend y el backend pueden vincularse al mismo repositorio, cada
uno con su propio Root Directory. Así se mantienen dos despliegues
separados.
Se recomienda configurar filtros de rutas o mecanismos equivalentes para
que los cambios en `frontend/` no provoquen una compilación innecesaria
del backend, y viceversa. Hay que revisar cuidadosamente los filtros
para no excluir archivos compartidos que afecten a la compilación.
PostgreSQL es un recurso administrado independiente: no se crea desde
una carpeta del repositorio ni se reconstruye con cada commit.
---
8. Variables de entorno
Las variables deben configurarse en el panel de Render para cada
servicio. No deben almacenarse en el repositorio.
8.1 Backend
Ejemplo de referencia, sujeto a la configuración real:
``` env
NODE_ENV=production
PORT=10000
DATABASE_URL=<URL_PRIVADA_DE_POSTGRESQL>
CORS_ORIGIN=<URL_DEL_FRONTEND>
JWT_SECRET=<SECRETO_GENERADO>
```
Consideraciones:
Render proporciona el puerto mediante `PORT`; el valor de ejemplo no
debe reemplazar el mecanismo dinámico.
`DATABASE_URL` debe utilizar la URL interna cuando sea compatible
con la configuración de red y región.
`CORS_ORIGIN` debe contener el origen exacto autorizado del
frontend.
`JWT_SECRET` debe ser aleatorio, robusto y exclusivo del entorno.
Si se usan cookies, configurar correctamente `Secure`, `HttpOnly` y
`SameSite`.
Añadir otras variables solo si el código las requiere.
8.2 Frontend
Para Vite:
``` env
VITE_API_BASE_URL=<URL_PUBLICA_DEL_BACKEND>
```
No incluir `DATABASE_URL`, `JWT_SECRET`, claves privadas ni credenciales
administrativas en el frontend.
8.3 Separación de entornos
Se recomienda mantener valores distintos para:
Desarrollo local.
Pruebas en Render.
Producción institucional.
Nunca reutilizar credenciales de desarrollo para producción. Cuando se
migre al servidor UPLA, se deben generar nuevos secretos y credenciales.
---
9. Configuración de red y comunicación
9.1 Flujo de comunicación
El navegador solicita el frontend mediante HTTPS.
El frontend realiza solicitudes HTTPS a la API pública del backend.
El backend valida la sesión, permisos y reglas de negocio.
El backend consulta PostgreSQL mediante la conexión privada cuando
esté disponible.
La respuesta vuelve al frontend.
9.2 Reglas de seguridad de red
No conectar el navegador directamente a PostgreSQL.
No publicar la URL interna de PostgreSQL.
Evitar habilitar conexiones externas a la base si no son necesarias.
Limitar CORS a los dominios autorizados.
Utilizar HTTPS para las comunicaciones públicas.
Mantener frontend, backend y PostgreSQL en una región compatible
para reducir latencia y facilitar la conexión privada.
9.3 Dominios
Durante las pruebas pueden utilizarse los subdominios proporcionados por
Render. Si se configura un dominio propio, se recomienda separar:
`app.<dominio-institucional>` para el frontend.
`api.<dominio-institucional>` para el backend.
Los nombres son ejemplos; la disponibilidad y titularidad del dominio
deben confirmarse con la institución.
---
10. Migraciones de base de datos con Prisma
10.1 Procedimiento recomendado
Desarrollar y probar el cambio de esquema localmente.
Crear una migración Prisma con nombre descriptivo.
Revisar el SQL generado y comprobar que no elimina o modifica datos
de forma inesperada.
Versionar la migración en GitHub.
Desplegar el backend.
Ejecutar `prisma migrate deploy` como paso controlado de despliegue.
Verificar el estado de las migraciones.
Ejecutar pruebas de lectura y escritura.
10.2 Precauciones
No generar migraciones directamente en producción como práctica
habitual.
No utilizar `prisma migrate reset` en una base con datos que deban
conservarse.
No ejecutar `prisma db push` como sustituto de migraciones
controladas en producción.
Coordinar cambios incompatibles entre frontend, backend y base de
datos.
Realizar una copia de seguridad antes de migraciones de riesgo.
Definir un procedimiento de reversión; una migración aplicada no
siempre puede revertirse automáticamente.
10.3 Automatización
Las migraciones pueden ejecutarse como parte de un proceso controlado de
despliegue o mediante un trabajo previo. La decisión debe considerar que
dos despliegues simultáneos no deben ejecutar migraciones conflictivas.
Para el primer despliegue, es preferible ejecutar y verificar la
migración de manera explícita antes de habilitar el sistema a los
usuarios de prueba.
---
11. Seguridad de la aplicación
El sistema administra información de docentes, demanda académica,
disponibilidad y asignaciones. Aunque el despliegue sea temporal, deben
aplicarse controles de seguridad.
11.1 Acceso y autenticación
Almacenar contraseñas con un algoritmo de hash apropiado, como
Argon2id o bcrypt con parámetros actuales.
Aplicar políticas de contraseñas y limitación de intentos.
Proteger los endpoints de autenticación contra fuerza bruta.
Gestionar expiración, renovación y revocación de sesiones.
No almacenar contraseñas en texto plano.
No registrar tokens ni credenciales en logs.
11.2 Autorización
Aplicar autorización en el backend, no solo ocultar opciones en la
interfaz.
Validar rol, permiso y ámbito del recurso en cada operación.
Prevenir accesos indebidos a registros mediante identificadores
manipulados (BOLA/IDOR).
Separar las facultades de operador, revisor y autoridad aprobadora
de acuerdo con las reglas institucionales confirmadas.
No confiar en roles o identificadores enviados por el navegador.
11.3 Protección de datos y auditoría
Utilizar datos ficticios o anonimizados durante las pruebas.
Registrar acciones relevantes de creación, modificación, revisión y
aprobación.
Evitar almacenar información sensible innecesaria en logs.
Limitar el acceso a logs y respaldos.
Definir retención y eliminación de datos de prueba.
No declarar cumplimiento legal o institucional sin una evaluación
formal.
11.4 Seguridad de infraestructura
Mantener dependencias actualizadas.
Revisar vulnerabilidades del frontend y backend.
Mantener secretos en el gestor de variables de Render.
Restringir el acceso al panel de Render y a GitHub mediante MFA
cuando esté disponible.
Revisar los permisos de los miembros del equipo.
Configurar respaldos y probar restauraciones.
Evitar exponer interfaces administrativas innecesarias.
---
12. Limitaciones y elección del plan
12.1 Plan gratuito
El plan gratuito puede ser útil para pruebas iniciales, demostraciones y
validación técnica, pero tiene restricciones relevantes:
Los Web Services gratuitos pueden suspenderse tras un periodo sin
tráfico y tardar en reactivarse.
El servicio gratuito de PostgreSQL tiene límites de almacenamiento y
duración, y no debe considerarse almacenamiento institucional
permanente.
Los recursos de cómputo son limitados.
No debe asumirse que el plan gratuito ofrece las garantías
operativas necesarias para producción.
La disponibilidad de respaldos, recuperación y otras funciones
depende del plan vigente.
Por estas razones, no se recomienda usar el plan gratuito para conservar
datos institucionales importantes ni para un piloto que requiera
disponibilidad continua.
12.2 Planes pagados
Para una validación prolongada o un piloto controlado se recomienda
evaluar:
Backend con recursos suficientes para NestJS y la concurrencia
prevista.
PostgreSQL con almacenamiento y respaldos apropiados.
Región común para los servicios.
Política de backup y recuperación.
Costos mensuales y límites de uso.
No se fija un costo en este documento porque los precios y
características de Render pueden cambiar. Deben verificarse en la página
oficial de precios antes de contratar.
12.3 Dimensionamiento
No es posible definir con rigor CPU, memoria o almacenamiento sin
conocer:
Número de usuarios concurrentes esperado.
Cantidad de docentes, asignaturas, secciones y periodos.
Volumen de registros y auditoría.
Frecuencia de consultas y reportes.
Tamaño de archivos, si se incorporan.
Requisitos de disponibilidad y recuperación.
Se recomienda iniciar con una configuración pequeña de prueba, medir
consumo y latencia, y dimensionar el entorno antes del piloto
institucional.
---
13. Pruebas posteriores al despliegue
Las pruebas deben ejecutarse después de que los tres servicios estén
operativos.
13.1 Pruebas de infraestructura
[ ] El frontend responde mediante HTTPS.
[ ] El backend responde mediante HTTPS.
[ ] El endpoint de salud devuelve un estado correcto.
[ ] El backend puede conectarse a PostgreSQL.
[ ] La conexión utiliza la dirección interna cuando corresponde.
[ ] No hay errores recurrentes en logs.
[ ] Las variables de entorno están completas.
[ ] El frontend apunta al backend correcto.
13.2 Pruebas funcionales
[ ] Inicio y cierre de sesión.
[ ] Recuperación o cambio de contraseña, si está implementado.
[ ] Control de acceso por roles.
[ ] Gestión de usuarios.
[ ] Gestión de periodos académicos.
[ ] Gestión de docentes y asignaturas.
[ ] Registro de demanda académica.
[ ] Registro de disponibilidad.
[ ] Asignación de carga.
[ ] Cálculos de horas y cobertura.
[ ] Validaciones de reglas de negocio.
[ ] Revisión y observaciones.
[ ] Aprobación de versiones.
[ ] Reportes.
[ ] Auditoría y trazabilidad.
La lista debe ajustarse a los módulos realmente implementados y a los
criterios de aceptación aprobados por UPLA.
13.3 Pruebas de seguridad
[ ] Un usuario sin sesión no accede a rutas protegidas.
[ ] Un usuario no autorizado no puede ejecutar operaciones de otro
rol.
[ ] La modificación de identificadores no permite acceder a recursos
ajenos.
[ ] CORS rechaza orígenes no autorizados.
[ ] No se exponen secretos en el bundle frontend.
[ ] No se muestran trazas internas al usuario.
[ ] Los logs no contienen contraseñas ni tokens.
[ ] Las cookies, si se utilizan, tienen atributos seguros.
[ ] Las operaciones críticas quedan auditadas.
13.4 Pruebas de rendimiento
Medir tiempo de respuesta de endpoints principales.
Medir latencia de consultas frecuentes.
Probar concurrencia representativa.
Revisar CPU y memoria del backend.
Revisar conexiones y consumo de PostgreSQL.
Identificar consultas lentas y falta de índices.
Los umbrales de aceptación deben acordarse antes de ejecutar la
evaluación. No se deben declarar resultados de rendimiento sin
mediciones.
---
14. Monitoreo y operación durante las pruebas
Revisar periódicamente los logs del backend.
Supervisar errores HTTP 4xx y 5xx.
Medir tiempos de respuesta.
Vigilar consumo de CPU y memoria.
Vigilar conexiones y almacenamiento de PostgreSQL.
Registrar incidentes y acciones correctivas.
Verificar periódicamente la integridad de los datos.
Probar el procedimiento de respaldo y restauración.
El equipo debe definir quién tiene acceso administrativo a Render y
quién está autorizado para modificar variables, desplegar versiones o
acceder a la base de datos.
---
15. Respaldo y recuperación
15.1 Durante la etapa Render
Confirmar qué modalidad de backup ofrece el plan contratado.
Revisar frecuencia, retención y alcance de los respaldos.
Realizar exportaciones lógicas adicionales cuando corresponda.
Guardar los respaldos en una ubicación segura y separada de la
instancia original.
Cifrar los archivos de respaldo cuando contengan información no
pública.
Probar la restauración en una instancia distinta antes de depender
del respaldo.
15.2 Exportación lógica
Una exportación PostgreSQL puede realizarse con `pg_dump`, usando las
credenciales protegidas en el entorno de ejecución:
``` bash
pg_dump --format=custom --no-owner --no-acl   --dbname="$DATABASE_URL"   --file="upla_backup.dump"
```
El comando es ilustrativo. Debe ejecutarse desde un entorno con
conectividad autorizada a la base de datos y con una versión de cliente
PostgreSQL compatible. No incluir la contraseña directamente en el
comando ni guardar el archivo en un repositorio público.
15.3 Restauración
Ejemplo conceptual:
``` bash
pg_restore --no-owner --no-acl   --dbname="$DATABASE_URL_DESTINO"   upla_backup.dump
```
La restauración debe probarse en una base de destino vacía o preparada,
siguiendo el procedimiento de recuperación definido. Verificar
extensiones, roles, permisos, secuencias, integridad y conteos de
registros.
---
16. Migración posterior al servidor institucional UPLA
Render se utilizará como entorno temporal de validación. Cuando la
institución apruebe el sistema, se migrarán frontend, backend y base de
datos al servidor institucional.
16.1 Información que debe conocerse del servidor UPLA
Sistema operativo y versión.
CPU, RAM y almacenamiento disponible.
Tecnología de virtualización o contenedores, si existe.
Versión de Node.js soportada.
Versión de PostgreSQL aprobada.
Disponibilidad de Docker y Docker Compose.
Dominio o subdominios institucionales.
Certificados TLS/HTTPS.
Reglas de firewall y puertos autorizados.
Método de acceso administrativo.
Política institucional de respaldos.
Monitoreo y alertas.
Restricciones de red y acceso desde Internet.
Responsable de infraestructura y responsable de base de datos.
16.2 Secuencia de migración
Obtener autorización para instalar el sistema en la infraestructura
institucional.
Preparar el servidor y validar capacidad.
Instalar runtime y dependencias o preparar imágenes Docker, según la
decisión técnica.
Configurar PostgreSQL y sus políticas de acceso.
Crear la base de datos de destino.
Configurar secretos nuevos para producción.
Desplegar el backend.
Aplicar las migraciones Prisma revisadas.
Exportar la base de Render y restaurarla en PostgreSQL
institucional, si se trasladarán los datos de prueba.
Desplegar el frontend.
Configurar dominio, DNS, HTTPS y CORS.
Ejecutar pruebas funcionales, de seguridad y rendimiento.
Verificar respaldos y restauración.
Obtener conformidad institucional antes de habilitar usuarios.
16.3 Consideraciones de migración
No copiar directamente las credenciales de Render al entorno
institucional.
No asumir que las direcciones internas de Render funcionarán fuera
de Render.
Cambiar las variables de conexión y los orígenes CORS.
Confirmar compatibilidad de versiones PostgreSQL y extensiones.
Revisar las migraciones pendientes antes de cambiar de entorno.
Definir una ventana de migración y congelamiento de escrituras si se
trasladan datos que deban mantenerse consistentes.
Conservar un respaldo previo a la migración.
Validar conteos e integridad de registros después de restaurar.
---
17. Riesgos y medidas de mitigación
---
Riesgo                  Impacto                 Medida de mitigación
---
Suspensión del backend  Demora en la primera    Usar plan siempre
gratuito                solicitud               activo para piloto que
requiera continuidad.
Expiración o límite de  Pérdida o interrupción  No usarlo como
PostgreSQL gratuito     de datos                almacenamiento
permanente; usar plan
adecuado y backups.
Exposición de secretos  Compromiso de servicios Variables de entorno y
en GitHub                                       rotación inmediata ante
exposición.
CORS incorrecto         Frontend no puede       Lista explícita de
consumir la API o se    orígenes permitidos.
habilita origen  
indebido
Migración defectuosa    Pérdida o               Revisar SQL, respaldar
inconsistencia de datos y probar restauración.
Recursos insuficientes  Lentitud o errores      Medir consumo y
aumentar recursos según
resultados.
Acceso indebido por rol Exposición o            Autorización backend y
modificación de         pruebas BOLA/IDOR.
información
Dependencia del         Dificultad de traslado  Mantener PostgreSQL
proveedor                                       estándar, migraciones y
respaldos exportables.
Configuración de        Interrupción o          Checklist de aceptación
producción incompleta   exposición              y revisión
institucional.
---
18. Criterios de aceptación del despliegue temporal
El despliegue en Render se considerará técnicamente aceptable cuando:
Frontend, backend y PostgreSQL estén operativos.
El frontend consuma correctamente la API.
El backend se conecte a PostgreSQL.
Las migraciones Prisma estén aplicadas y verificadas.
Las funciones implementadas superen sus pruebas de aceptación.
Los permisos por rol estén comprobados en backend.
No existan secretos expuestos en repositorios o bundles.
HTTPS y CORS estén configurados.
Exista un procedimiento probado de respaldo y restauración.
Se haya documentado el procedimiento para migrar al servidor
institucional.
La aprobación técnica del despliegue no sustituye la aceptación
funcional ni la autorización institucional para utilizar datos reales.
---
19. Plan de ejecución propuesto
Fase   Actividad                           Resultado
---
1      Revisar monorepo y scripts          Estructura y comandos confirmados
2      Crear PostgreSQL en Render          Base disponible
3      Configurar backend                  API desplegada y conectada
4      Aplicar migraciones Prisma          Esquema de base creado
5      Configurar frontend                 Sitio publicado
6      Configurar dominios, HTTPS y CORS   Comunicación segura
7      Ejecutar pruebas                    Evidencia de funcionamiento
8      Validación institucional            Observaciones y conformidad
9      Preparar migración                  Plan para servidor UPLA
El orden puede ajustarse a las dependencias técnicas. Es recomendable
disponer primero de PostgreSQL, después desplegar y conectar el backend,
y finalmente configurar el frontend con la URL pública de la API.
---
20. Lista de verificación operativa
Repositorio
[ ] Existe un único repositorio GitHub.
[ ] `frontend/` y `backend/` están correctamente separados.
[ ] Los archivos de bloqueo están versionados.
[ ] Las migraciones Prisma están versionadas.
[ ] No hay secretos ni archivos `.env` en GitHub.
[ ] El README documenta cómo ejecutar ambos proyectos.
Render
[ ] PostgreSQL fue creado en la región elegida.
[ ] El backend está configurado con Root Directory `backend`.
[ ] El frontend está configurado con Root Directory `frontend`.
[ ] Los comandos de build y start corresponden al proyecto real.
[ ] El backend escucha en `0.0.0.0` y usa `PORT`.
[ ] La URL interna de PostgreSQL está configurada en el backend.
[ ] La URL pública de la API está configurada en el frontend.
[ ] CORS está limitado al frontend autorizado.
[ ] Los tres servicios están operativos.
Base de datos
[ ] Prisma genera el cliente correctamente.
[ ] `prisma migrate deploy` se ejecutó sin errores.
[ ] Las tablas y relaciones esperadas existen.
[ ] Se verificaron operaciones de lectura y escritura.
[ ] Se configuró respaldo acorde al plan.
[ ] Se probó una restauración.
Seguridad
[ ] MFA está habilitado para las cuentas administrativas cuando esté
disponible.
[ ] Los secretos no están en el repositorio.
[ ] Los endpoints están protegidos.
[ ] Los roles y permisos se validaron en backend.
[ ] Los logs no muestran credenciales ni tokens.
[ ] No se utilizan datos reales sin autorización.
Migración institucional
[ ] Se conoce la infraestructura de destino.
[ ] Se confirmó la versión de PostgreSQL.
[ ] Se dispone de respaldo exportable.
[ ] Se documentaron las variables necesarias.
[ ] Se definió una ventana de migración.
[ ] Se verificó la restauración en destino.
[ ] Se completaron pruebas posteriores a la migración.
---
21. Recomendación técnica final
Para la etapa de validación se recomienda mantener el monorepo y
desplegar tres servicios independientes en Render:
Frontend: Render Static Site.
Backend: Render Web Service.
Base de datos: Render PostgreSQL.
No es obligatorio utilizar Docker para esta configuración. La separación
por servicios permite desplegar y mantener cada componente de manera
independiente, mientras que el repositorio único facilita el control de
versiones.
Render debe considerarse un entorno temporal de pruebas y validación. La
puesta en producción institucional deberá realizarse en el servidor de
UPLA, después de confirmar requisitos de infraestructura, seguridad,
respaldo, rendimiento y aceptación funcional.
La decisión de plan, capacidad y costo debe tomarse después de medir el
uso real y verificar las condiciones vigentes del proveedor.
---
22. Documentación oficial
Consultar la documentación vigente antes de ejecutar el despliegue,
porque las características, límites y precios pueden cambiar:
Render --- documentación general: https://render.com/docs
Render --- servicios web: https://render.com/docs/web-services
Render --- sitios estáticos: https://render.com/docs/static-sites
Render --- PostgreSQL: https://render.com/docs/databases
Render --- despliegues desde Git: https://render.com/docs/deploys
Render --- variables de entorno:
https://render.com/docs/configure-environment-variables
Render --- redes privadas: https://render.com/docs/private-network
Render --- planes gratuitos: https://render.com/docs/free
Render --- precios: https://render.com/pricing
Prisma --- despliegue de migraciones:
https://www.prisma.io/docs/orm/prisma-migrate/workflows/development-and-production
Prisma --- referencia de comandos:
https://www.prisma.io/docs/orm/reference/prisma-cli-reference
---
Fin del informe.