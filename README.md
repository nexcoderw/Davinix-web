# DANIVIX

DANIVIX is a production-oriented foundation for an AI-powered streaming and interactive filmmaking platform. It combines a Flutter client with a modular Django REST backend, PostgreSQL, Redis, Celery, JWT authentication, OpenAPI, and S3-compatible media architecture.

## Quick start

1. Copy `.env.example` to `.env` and replace `DJANGO_SECRET_KEY`.
2. Run `docker compose up --build`.
3. Open `http://localhost:8000/api/docs/`.
4. In another terminal run `cd mobile && flutter pub get && flutter run --dart-define=API_BASE_URL=http://10.0.2.2:8000/api/v1`.

See [docs/README.md](docs/README.md) for platform-specific addresses, architecture, standards, and verification.
