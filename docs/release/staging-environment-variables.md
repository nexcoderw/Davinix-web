# Staging environment variables

Configure these in Render’s service environment, never in Git. Values below
are names and behavior only; no secret values are included.

## Backend API

| Variable | Required | Secret | Purpose |
|---|---:|---:|---|
| `DJANGO_SETTINGS_MODULE` | yes | no | `config.settings.production` |
| `DJANGO_SECRET_KEY` | yes | yes | Django signing key; generate in Render |
| `DJANGO_DEBUG` | yes | no | Must be `false` |
| `DJANGO_ALLOWED_HOSTS` | yes | no | API hostname(s) |
| `RENDER_EXTERNAL_HOSTNAME` | automatic | no | Render-provided hostname appended safely to allowed hosts |
| `DJANGO_CSRF_TRUSTED_ORIGINS` | yes | no | HTTPS frontend origin(s) |
| `CORS_ALLOWED_ORIGINS` | yes | no | Exact frontend origin(s) |
| `FRONTEND_URL` | yes | no | Password and redirect links |
| `DATABASE_URL` | yes | yes | Render Postgres connection string |
| `REDIS_URL` | optional | yes | Celery broker; Key Value URL |

## Storage

`MEDIA_STORAGE_REQUIRED`, `MEDIA_STORAGE_ENDPOINT_URL`,
`MEDIA_STORAGE_PUBLIC_ENDPOINT_URL`, `MEDIA_STORAGE_ACCESS_KEY`,
`MEDIA_STORAGE_SECRET_KEY`, `MEDIA_STORAGE_BUCKET`,
`MEDIA_STORAGE_PUBLIC_DOMAIN`, `MEDIA_STORAGE_REGION` and the presigned expiry
variables use the existing names. Leave storage disabled only for explicitly
documented, non-durable staging tests. Do not make private media public.

## Email and payments

Use the existing `EMAIL_*` and `DEFAULT_FROM_EMAIL` variables. Console email is
safe for initial tests. Keep `PAYMENT_SANDBOX_ENABLED=false` until sandbox
credentials and webhook verification are deliberately configured. Never add
production payment credentials.

## Frontend and Flutter

The Next.js service uses server-only `DJANGO_API_BASE_URL`. Flutter uses
`--dart-define=API_BASE_URL=https://<staging-api>/api/v1` and optionally
`--dart-define=WEB_BASE_URL=https://<staging-web>`; release builds reject HTTP.
