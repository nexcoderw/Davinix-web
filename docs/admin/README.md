# DANIVIX administration

The web administration console is available at `/admin` and is separate from
the existing Django admin site. It is a protected Next.js surface backed by the
Django administration API.

## Local access

Start Django and the web application in separate terminals:

```bash
venv/bin/python backend/manage.py runserver
cd frontend && npm run dev
```

Open `http://localhost:3000/admin` and sign in with an authorized test
administrator. Do not place credentials in this document or in source control.

## Current scope

Phase 1 provides the authenticated shell, identity verification, responsive
navigation, overview loading/error states, and reusable table/state components.
Mutation workflows such as suspension, moderation decisions, payout processing
and staff privilege changes are intentionally deferred.

See [phase-1-admin-foundation.md](phase-1-admin-foundation.md) for the
architecture, security decisions, validation results and Phase 2 plan.

Phase 3 report work is documented in
[phase-3-moderation.md](phase-3-moderation.md). It currently provides a
read-only, permission-protected reports queue using the existing community
report models.
