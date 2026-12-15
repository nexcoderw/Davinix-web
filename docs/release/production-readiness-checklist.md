# Production readiness checklist

## Application

- **PASS** Django system checks, migration drift, Ruff, backend tests, Flutter formatting, analysis, tests, and JavaScript web build.
- **BLOCKED** Authorized HLS ingest/transcoding/storage/CDN delivery.
- **BLOCKED** Approved AI provider, moderation, cost controls, and artifact storage.
- **BLOCKED** Live payments, app-store compliance, reconciliation, refunds and chargebacks.
- **BLOCKED** Creator agreement, identity/tax checks, payout provider and settlement verification.
- **BLOCKED** Privileged MFA and hardened administrative session policy.
- **PASS** Flutter analysis, formatting, diff checks, and the complete mobile suite (166 tests).
- **BLOCKED** Android production release signing until a non-debug keystore is supplied through the documented `DANIVIX_RELEASE_*` variables.
- **UNVERIFIED** Android release APK: the prior Gradle attempt stalled for approximately 279 seconds and was stopped with exit code 130 without a diagnostic.

## Infrastructure and operations

- **BLOCKED** Docker Compose validation locally because Docker is unavailable; CI now validates it.
- **BLOCKED** Production PostgreSQL, Redis and Celery smoke/load/concurrency testing.
- **BLOCKED** S3-compatible storage, CDN, TLS, DNS and production CORS/hosts configuration.
- **BLOCKED** Central logs, metrics, traces, alerts and incident routing.
- **BLOCKED** Encrypted backups and a witnessed restore drill with measured RPO/RTO.
- **BLOCKED** Dependency vulnerability and container image scanning policy.

Launch decision: **NOT READY**. Authentication, media, money, recovery, monitoring, production signing, and physical-device evidence require accountable owners and observed evidence before approval.

## Mobile release evidence

The mobile client currently uses Flutter, Riverpod, GoRouter, Dio, and rotating
JWT access/refresh tokens stored through OS secure storage. Development and
release API origins are supplied with `API_BASE_URL` and `WEB_BASE_URL`; release
builds reject non-HTTPS origins.

The Android release build no longer falls back to the debug signing key. Before
building a production artifact, provide these values through CI secrets or
Gradle properties, never by committing them:

```text
DANIVIX_RELEASE_STORE_FILE
DANIVIX_RELEASE_STORE_PASSWORD
DANIVIX_RELEASE_KEY_ALIAS
DANIVIX_RELEASE_KEY_PASSWORD
```

The repository does not contain production keystores, store credentials,
provider credentials, push-notification credentials, or crash-reporting
credentials. Android, iOS, and browser journeys still require physical-device
or deployed-target verification.
