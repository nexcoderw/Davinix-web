# DANIVIX web frontend

This directory contains the standalone DANIVIX Next.js App Router and strict
TypeScript web application.

The web frontend consumes the documented versioned Django REST API. It must
not duplicate backend business rules, embed secrets, or import Flutter mobile
implementation files.

## Local development

1. Copy `.env.example` to `.env.local`.
2. Set `DJANGO_API_BASE_URL` to the Django `/api/v1` base URL. This variable is
   server-only and must not use the `NEXT_PUBLIC_` prefix.
3. Run `npm install`.
4. Run `npm run dev`.

The web server authenticates with Django and stores JWTs only in secure,
`HttpOnly` cookies. Browser components call same-origin Route Handlers and must
never receive or persist tokens.

Read `AGENTS.md` and `docs/README.md` before changing the web application.
Repository-wide CI, Docker Compose, documentation, and shared tooling remain
at the repository root.
