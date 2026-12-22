# Phase 3 — Reports and moderation foundation

## Existing architecture reviewed

DANIVIX already had `CreatorProfileReport`, `CommentReport` and `ReviewReport`
models in the community app. Public profile, comment and review reporting was
already authenticated, throttled and protected against duplicate reports by
database constraints. The administration app already had capability-based
permissions, `ModerationCase`/`ModerationDecision` records and audit services.

## Implemented in this phase

- Added a protected, paginated `GET /api/v1/admin/reports/` endpoint that
  combines the existing profile, comment and review report records.
- Added status and reason filtering through the existing request allow-list.
- Kept reporter identity out of the report list response.
- Added `/admin/reports` to the administrative navigation and reusable resource
  table.
- Added an administration test for moderator access, pagination and reporter
  privacy.

## Security decisions

The reports endpoint requires the existing `moderation` capability. It uses
server-side pagination and never trusts frontend role state. Public report
creation remains throttled and duplicate-protected. Receiving reports does not
automatically punish an account or hide content. No private messages are
included in the report response.

## Deferred work

The current report models do not cover story/chapter/user targets, and there is
no existing appeal model or enforcement-notification workflow. Those need a
separate reviewed design and migration before implementation. Content hide and
restore services exist for some community objects, but this phase does not add
new destructive actions or silently alter author content. The next increment
should add report detail and validated lifecycle transitions using the existing
`ModerationCase` and audit services, then add reversible restriction propagation
to every public story/search/read path.

## Validation

- Backend administration tests: 10 passed.
- Frontend admin/BFF tests: 10 passed.
- Frontend TypeScript, ESLint and Prettier checks passed.
- Browser screenshots and computed-style verification were not performed in
  this environment.
