# DANIVIX Render staging deployment

## Architecture

The repository contains a Django API under `backend/`, a Next.js application
under `frontend/`, and Flutter under `mobile/`. `render.yaml` defines a free
staging Django web service, a free Render Key Value instance and a free Render
Postgres database, plus a separate free Next.js web service. No service is
created by this repository; the owner must review and apply the Blueprint.

Backend root directory: `backend`  
Backend build: Dockerfile (`pip install .[dev]`)  
Backend start: `python manage.py collectstatic --noinput && gunicorn config.wsgi:application --bind 0.0.0.0:$PORT`  
Health check: `/health/`  
Frontend root directory: `frontend`  
Frontend build: `npm ci && npm run build`  
Frontend start: `npm run start`

## Manual Render steps

1. Connect the repository in Render and review `render.yaml` before applying it.
2. Create the staging Postgres database and confirm its generated connection
   string is attached only to the staging API service.
3. Create the API service with the Blueprint. Set `DJANGO_ALLOWED_HOSTS`,
   `CORS_ALLOWED_ORIGINS`, `DJANGO_CSRF_TRUSTED_ORIGINS` and `FRONTEND_URL` to
   the actual staging origins.
4. Deploy and run `python manage.py migrate --noinput` from the API service
   shell only after checking the database identity and environment.
5. Create a staging administrator interactively with
   `python manage.py createsuperuser`; never document the password.
6. Deploy the frontend and set its server-only `DJANGO_API_BASE_URL` to the API
   URL. Do not use a `NEXT_PUBLIC_*` variable for this secret-bearing server
   connection.
7. Open `/admin`, verify an authorized account, then run the smoke checklist.
8. Configure Flutter with the hosted HTTPS API using `--dart-define`; do not
   write the temporary Render URL into source files.

Do not run migrations against production or an unidentified database. Do not
enable R2, payment credentials, email delivery or real announcements during
initial staging validation.

## Free-tier constraints

Render documents that free web services spin down, share 750 free instance
hours per workspace each month, and free Postgres is limited to 1 GB and
expires after 30 days. Free Key Value has no persistence on upgrade. These
limits make this suitable for short staging tests, not durable production.
