# Celery workers

Redis is the local broker and result backend. The worker image includes FFmpeg and registers catalog media inspection, AI generation, export, community notification, and diagnostic tasks.

Check registration and liveness with `docker compose exec worker celery -A config inspect registered` and `docker compose exec worker celery -A config inspect ping`. Inspect failures using worker logs and durable domain job/media status; Celery result state alone is not the business source of truth. Retries are bounded and billable AI retries must reuse the existing reservation.
