# Known issues

## Critical launch blockers

- No production media pipeline or verified playable HLS assets.
- No live payment, app-store billing, payout, or approved AI provider.
- No production secrets, infrastructure health evidence, monitoring, backup restore evidence, or privileged MFA.

## High priority

- Eight specialized admin areas have APIs but no dedicated Flutter tables.
- Subscription expiry/renewal and provider reconciliation are not scheduled.
- Refund events do not yet implement a complete entitlement/credit reversal policy.
- PostgreSQL row-lock and concurrent wallet tests have not run.
- Redis, Celery and storage health remain unverified.
- Flutter Web reports existing secure-storage WebAssembly incompatibilities; JavaScript web build succeeds.

## Medium priority

- Studio scene reordering lacks a dedicated validated API.
- Push notifications and admin role-assignment workflow are incomplete.
- Analytics cannot claim unique viewers, retention, or reliable watch time with current events.
- Demo media metadata exists, but demo content does not create authorized playable media.
