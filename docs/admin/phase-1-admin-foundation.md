# Phase 1 — Admin foundation

## Architecture discovered

DANIVIX uses a Next.js 16 frontend and Django REST backend. The web session is
handled by the existing auth/session utilities. Requests from the browser pass
through `frontend/src/app/api/platform/[...path]/route.ts`, which forwards the
authenticated session and enforces CSRF and allow-listed paths. Django remains
the authorization authority.

## Authentication and authorization

`AdminGate` calls `admin/access` before rendering the shell. The endpoint now
accepts any active user with a documented administration capability and returns
only the identity fields needed by the shell plus capability names. The backend
uses the existing groups and roles (`Content Administrator`, `Moderator`,
`Creator Support`, `Finance Administrator`, `Analytics Viewer`, and `Super
Administrator`) through `has_admin_capability`. Ordinary readers, creators,
inactive users and unauthenticated requests are denied server-side.

The frontend does not use local storage, URL flags or client-only roles to grant
access. Logout uses the existing secure browser sign-out flow. Session failures
redirect to login; forbidden and unavailable states are explicit and do not
leak credentials or tokens.

## Implemented foundation

- Dedicated `/admin` layout, sidebar, header, theme control and account menu.
- Responsive navigation and mobile sidebar behavior.
- Existing story manager retained without replacing Django admin.
- Overview page using authoritative `admin/overview` metrics only.
- Reusable resource table, search/filter toolbar, loading, empty and error
  states for future administrative modules.
- BFF route validation for administrative read paths and protected writes.
- Light-first Danivix tokens with dark-theme support inherited from the global
  design system.

The Phase 1 UI does not expose mutation controls for user suspension, story
removal, moderation decisions, payouts, privilege changes or bulk messaging.
Those operations remain deferred even where backend endpoints already exist.

## API endpoints reused

`admin/access`, `admin/overview`, `admin/stories`, `admin/users`,
`admin/creators`, `admin/movies`, `admin/moderation`, `admin/ai/jobs`, billing
read endpoints, `admin/analytics`, `admin/audit-logs`, `admin/system/health`,
and `admin/settings` are routed through the existing BFF and remain protected
by Django capability permissions.

## Validation

- Frontend typecheck, ESLint and Prettier checks passed.
- Frontend tests passed: 42 files, 128 tests.
- Production build passed.
- Django system check passed.
- Django migration dry-run check reported no changes.
- Browser screenshots at 1440, 1280, 768 and 390px were not captured in this
  environment; no browser-rendering claim is made.

## Known limitations and Phase 2

Legacy placeholder links remain for compatibility with the existing navigation
test and should be replaced with explicit unavailable states when their backend
APIs are documented. Phase 2 should add permission-aware navigation based on
the returned capabilities, paginated data-table controls, audited workflows,
and browser-based responsive verification. It must preserve Django as the
authoritative security boundary.
