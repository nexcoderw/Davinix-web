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

Phase 4 financial work is documented in
[phase-4-financial-management.md](phase-4-financial-management.md). Financial
views are read-only unless an existing audited payout review endpoint supports
the operation; no real payment or payout is executed by the dashboard.

Phase 5 platform management is documented in
[phase-5-platform-management.md](phase-5-platform-management.md). Unsupported
announcement, featured-content, feature-flag and staff-role workflows remain
explicitly unavailable rather than being represented by fake controls.

The final audit is documented in [phase-6-final-audit.md](phase-6-final-audit.md),
with operating procedures in [admin-operations-guide.md](admin-operations-guide.md),
the security checklist in [admin-security-checklist.md](admin-security-checklist.md),
and staging steps in [admin-staging-validation.md](admin-staging-validation.md).
