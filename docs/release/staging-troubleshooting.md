# Staging troubleshooting

## API fails to boot

Check `DJANGO_SECRET_KEY`, `DATABASE_URL`, allowed hosts and the service logs.
Production settings intentionally fail when required media storage variables are
missing while `MEDIA_STORAGE_REQUIRED=true`.

## CSRF or CORS errors

Use the exact HTTPS frontend origin in both `DJANGO_CSRF_TRUSTED_ORIGINS` and
`CORS_ALLOWED_ORIGINS`. Do not use a wildcard for authenticated requests.

## Static files missing

The container collects static assets at startup and serves them through
WhiteNoise. Review startup logs for a failed `collectstatic` command.

## Database unavailable

Confirm the service is attached to the staging database and remember that a
free Render Postgres database expires after 30 days. Do not point the service at
production to recover a failed deployment.

## Media, email or payments unavailable

This is expected until those staging integrations are separately configured.
Mark the affected smoke tests unverified rather than bypassing authorization or
making private content public.
