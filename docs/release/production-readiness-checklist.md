# Production readiness checklist

## Application

- **PASS** Django system checks, migration drift, Ruff, backend tests, Flutter formatting, analysis, tests, and JavaScript web build.
- **BLOCKED** Authorized HLS ingest/transcoding/storage/CDN delivery.
- **BLOCKED** Approved AI provider, moderation, cost controls, and artifact storage.
- **BLOCKED** Live payments, app-store compliance, reconciliation, refunds and chargebacks.
- **BLOCKED** Creator agreement, identity/tax checks, payout provider and settlement verification.
- **BLOCKED** Privileged MFA and hardened administrative session policy.
- **PASS** Android debug APK and JavaScript Flutter Web production builds completed.

## Infrastructure and operations

- **BLOCKED** Docker Compose validation locally because Docker is unavailable; CI now validates it.
- **BLOCKED** Production PostgreSQL, Redis and Celery smoke/load/concurrency testing.
- **BLOCKED** S3-compatible storage, CDN, TLS, DNS and production CORS/hosts configuration.
- **BLOCKED** Central logs, metrics, traces, alerts and incident routing.
- **BLOCKED** Encrypted backups and a witnessed restore drill with measured RPO/RTO.
- **BLOCKED** Dependency vulnerability and container image scanning policy.

Launch decision: **NOT READY**. All BLOCKED items affecting authentication, media, money, recovery, or monitoring require accountable owners and evidence before approval.
