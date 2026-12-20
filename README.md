# Backend — Iglesia Nueva Esperanza

API en NestJS + TypeORM + PostgreSQL. Maneja usuarios/roles, ministerios,
asignaciones de servicio (con notificación por WhatsApp/SMS vía Twilio),
eventos, predicaciones y el contenido general del sitio (versículo, estado
en vivo).

## Requisitos (Mac)

- Node.js 18+
- Docker Desktop (para levantar Postgres)
- TablePlus (opcional, para ver la base de datos visualmente)

## Cómo correrlo

1. Levanta la base de datos:

   ```bash
   docker compose up -d
   ```

2. Copia el archivo de entorno y complétalo:

   ```bash
   cp .env.example .env
   ```

   Como mínimo, cambia `JWT_SECRET` y los datos del `SEED_PASTOR_*`.
   Los `TWILIO_*` puedes dejarlos vacíos por ahora — el envío de
   notificaciones fallará (con un log claro) hasta que los configures,
   pero el resto de la API funciona igual.

3. Instala dependencias y corre las migraciones automáticas (TypeORM las
   genera solo en desarrollo gracias a `synchronize: true`):

   ```bash
   npm install
   npm run start:dev
   ```

   La API queda en `http://localhost:3000`.

4. Crea el usuario pastor inicial:

   ```bash
   npm run seed
   ```

## Conectar TablePlus

Con el contenedor de Docker corriendo, crea una nueva conexión en TablePlus:

- Host: `localhost`
- Puerto: `5432`
- Usuario: `iglesia`
- Contraseña: `iglesia_dev_password` (o lo que hayas puesto en `.env`)
- Base de datos: `iglesia_nueva_esperanza`

## Roles

| Rol         | Puede...                                                        |
|-------------|------------------------------------------------------------------|
| `pastor`    | Ver y administrar absolutamente todo                             |
| `secretaria`| Administrar miembros, ministerios, asignaciones, eventos, predicaciones, contenido, y notificar |
| `lider`     | (reservado para una futura fase — administrar su propio ministerio) |
| `miembro`   | Ver su propio perfil (`/users/me`) y sus asignaciones (`/assignments/me`) |

## Endpoints principales

```
POST   /auth/login                     — login, devuelve { accessToken, user }

GET    /users/me                       — mi perfil
POST   /users                          — crear miembro (pastor/secretaria)
GET    /users                          — listar miembros (pastor/secretaria)
PATCH  /users/:id
DELETE /users/:id                      — baja lógica (pastor)

GET    /ministries                     — público (para la web)
POST   /ministries                     — pastor/secretaria
PATCH  /ministries/:id
DELETE /ministries/:id                 — pastor

GET    /assignments/me                 — mis asignaciones (cualquier miembro)
GET    /assignments?memberId=&date=    — todas (pastor/secretaria)
POST   /assignments                    — crear (con notifyNow: true para notificar de inmediato)
POST   /assignments/:id/notify         — (re)enviar notificación
PATCH  /assignments/:id
DELETE /assignments/:id

GET    /events                         — público (para la web)
POST   /events                         — pastor/secretaria
PATCH  /events/:id
DELETE /events/:id

GET    /sermons                        — público (para la web)
POST   /sermons                        — pastor/secretaria
PATCH  /sermons/:id
DELETE /sermons/:id

GET    /content                        — público — versículo del día + estado en vivo
PATCH  /content                        — pastor/secretaria
```

## Cómo probar rápido (con curl)

```bash
# Login
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"pastor@iglesia.com","password":"TU_PASSWORD"}'

# Usa el accessToken que te devuelve para las siguientes llamadas:
curl http://localhost:3000/users/me \
  -H "Authorization: Bearer TU_TOKEN"
```

## Notas de diseño

- **Notificaciones abstraídas**: `NotificationsService` no sabe que existe
  Twilio — solo conoce la interfaz `NotificationProvider`. Si más adelante
  migran a la API oficial de WhatsApp Business, se crea un nuevo provider
  que implemente esa misma interfaz y se cambia una sola línea en
  `notifications.module.ts`.
- **Lectura pública vs. privada**: los endpoints `GET` de `ministries`,
  `events`, `sermons` y `content` son públicos a propósito — son los que la
  web de presentación va a consumir sin necesidad de login. Todo lo demás
  requiere JWT + rol.
- **`synchronize: true`** es solo para desarrollo — antes de tener datos
  reales en producción, esto se debe cambiar a migraciones de TypeORM.

## Próximo paso

Con el backend funcionando, seguimos con la **app Flutter** para que
pastor/secretaria/miembros administren y reciban sus asignaciones desde el
teléfono, y luego conectamos la web (Angular) para que consuma estos mismos
endpoints públicos en vez de sus datos fijos actuales.
