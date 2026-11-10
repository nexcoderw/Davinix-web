# Local infrastructure stack

Copy `.env.example` to `.env` and replace every local placeholder. Never overwrite an existing `.env`. Start the API, PostgreSQL, Redis, Celery worker, and private MinIO development storage with `docker compose up --build`.

Services: API `:8000`, MinIO S3 `:9000`, MinIO console `:9001`, PostgreSQL and Redis on the internal Compose network. Volumes preserve database, queue, and object data. Do not use `docker compose down -v` on data you need.

Verify with `docker compose ps`, `docker compose logs worker`, `docker compose exec worker celery -A config inspect ping`, and `docker compose exec worker ffmpeg -version`. Docker was unavailable during Phase 10 implementation, so this stack configuration requires execution before beta approval.
