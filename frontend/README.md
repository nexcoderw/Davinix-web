# DANIVIX web frontend

This directory contains the standalone DANIVIX React and TypeScript web
application.

The web frontend consumes the documented versioned Django REST API. It must
not duplicate backend business rules, embed secrets, or import Flutter mobile
implementation files.

## Local development

1. Copy `.env.example` to `.env.local`.
2. Set `VITE_API_BASE_URL` to the Django `/api/v1` base URL.
3. Run `npm install`.
4. Run `npm run dev`.

Read `AGENTS.md` and `docs/README.md` before changing the web application.
Repository-wide CI, Docker Compose, documentation, and shared tooling remain
at the repository root.
