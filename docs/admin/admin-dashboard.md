# DANIVIX admin dashboard

The web admin console is a protected operational surface at `/admin`. It keeps
the existing Django administration routes authoritative and uses the Next.js
platform BFF for session forwarding, CSRF protection, allow-listed paths and
response handling.

## Implemented modules

- Overview: live totals and recent audit activity from `admin/overview`.
- Stories: the existing story manager and editor.
- Users and creators: account support and creator verification.
- Movies and moderation: publication inspection and audited moderation decisions.
- AI jobs: generation status monitoring.
- Transactions, subscriptions, credit wallets and payouts: finance read views;
  payout decisions require a reason.
- Analytics, audit logs and system health: read-only operational views.
- Settings: existing settings records remain server-authorized and updates are
  submitted with an audit reason.

## Security and permissions

`AdminGate` verifies `admin/access` before rendering the shell. Every request
continues through `/api/platform/[...path]`, which allow-lists the destination,
filters query and write fields, and enforces the existing CSRF token. Django
capability permissions remain the final authorization boundary; the UI does not
grant permissions or expose credentials. Destructive or state-changing actions
request a reason and are recorded by the backend audit service.

## Limitations

The console intentionally does not invent endpoints for the former placeholder
destinations (episodes, characters, categories and media). Those areas should
be added only when documented backend APIs and capability rules exist. Analytics
is read-only, and billing records are not editable from the dashboard.
