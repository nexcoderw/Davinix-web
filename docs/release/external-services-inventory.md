# External services inventory

This inventory separates repository implementation from provider configuration and
observed production evidence. A service is not marked operational merely because
an adapter or environment variable exists. Account owners must attach evidence
for each externally verified item before launch.

## Candidate providers (recommendations, not selections)

The current code has no confirmed production provider for payments, transactional
email, push delivery, or crash reporting. Cloudflare R2 is selected for the next
media integration stage, but its account, bucket, domain and credentials remain
unconfigured. Stage 1 candidates are Flutterwave for payment evaluation, R2 for
S3-compatible media,
Resend (with Brevo as an alternative) for transactional email, Firebase Cloud
Messaging for push, and Sentry for error monitoring. Compatibility, account
approval, pricing, regional availability, privacy review and sandbox evidence
must be confirmed before any adapter is implemented. See the
[`staging-environment-plan.md`](staging-environment-plan.md) for the decision
record and environment separation plan.

| Service / integration | Existing implementation | Production configuration and credentials | Development / sandbox test | Production verification | Owner | Status / blocker |
| --- | --- | --- | --- | --- | --- | --- |
| Backend hosting | Django WSGI/ASGI project, Docker/Compose configuration, production settings | Managed runtime, private network policy, `DJANGO_SECRET_KEY`, `DJANGO_ALLOWED_HOSTS`, database/Redis URLs, TLS termination | Run Compose health checks and Django checks | Deploy a pinned image, verify liveness/readiness, migrations, TLS and rollback | Backend/infrastructure owner | Implemented; infrastructure evidence required |
| PostgreSQL hosting and backups | Django uses PostgreSQL through `DATABASE_URL`; migration and concurrency tests exist | Managed PostgreSQL, encrypted backups, restricted roles, retention, PITR, backup credentials | Local/Postgres CI tests and migration checks | Restore a backup into an isolated environment; record RPO/RTO and integrity checks | Database/infrastructure owner | Requires infrastructure and witnessed restore |
| Redis and Celery | Redis broker/result backend; Celery worker handles media, notifications and maintenance tasks | Private Redis, TLS/authentication where supported, queue limits, worker capacity and monitoring | Compose worker ping/registered checks | Load/smoke test queues, retry behavior and dependency-aware readiness | Backend/infrastructure owner | Requires infrastructure/load evidence |
| Media/object storage | S3-compatible adapter (`boto3`) now supports R2 endpoint derivation, region `auto`, short-lived presigned PUT/GET helpers, and non-production-only bucket creation; private opaque keys and validation remain | Private staging R2 bucket, HTTPS endpoint, least-privilege key, encryption, lifecycle/retention, malware scanning, `MEDIA_STORAGE_*` variables | MinIO Compose, mocked S3 tests and synthetic media fixture | Upload, replace/delete, process, authorize and expire playback URLs; verify bucket policy and audit logs | Media/infrastructure owner | R2 selected and code-prepared; Cloudflare configuration/connectivity not verified |
| CDN/media delivery | Playback sessions create short-lived authorized media URLs; `MEDIA_DELIVERY_BASE_URL` is supported | HTTPS CDN/origin, manifest and segment protection, cache policy, signed-token validation, purge policy | Local direct storage playback | Verify authorized/expired/unauthorized playback and cache isolation from two networks | Media/infrastructure owner | Requires CDN and security verification |
| Payment processing | Provider-neutral interface currently exposes a sandbox adapter only; signed webhook, unique event IDs, idempotency and transactional grants are implemented | Select and approve a provider; configure server-side credentials, webhook secret, product IDs, return URLs and reconciliation access | `PAYMENT_SANDBOX_ENABLED` tests; never use sandbox routes in production | Sandbox checkout/webhook matrix, then human-approved provider certification; no client-side entitlement grants | Finance/backend owner | Sandbox-only; provider/legal configuration required |
| Refunds and reconciliation | Refund event state exists; payment/event records preserve provider references and processing status | Provider refund permissions, settlement exports, reconciliation job/report, chargeback and dispute process | Signed refund event and duplicate-event tests | Match provider settlement, ledger and entitlement state; test failure/retry and audit trail | Finance/backend owner | Requires provider and finance evidence |
| Creator payouts | Creator balance and payout request models enforce role, minimum and available-balance checks | Approved payout provider, KYC/identity result, tax forms, bank/wallet onboarding, review roles and settlement account | Database/service authorization tests only | Legal/finance approval, sandbox payout, manual review, settlement and reversal drill | Finance/legal owner | Not operational; compliance and provider required |
| Tax and identity verification | No provider integration; creator verification is staff-controlled domain state | Jurisdictional tax, KYC/KYB and sanctions requirements; approved processor and retention policy | Test fixtures must not contain real identity documents | Qualified legal review and provider verification before payouts | Legal/finance owner | Missing; human/legal review required |
| Push notifications | In-app, recipient-scoped notification records, preferences and Celery fan-out exist; no device-token or push provider adapter | Select platform provider, APNs/FCM credentials, token registry, rotation/revocation, preference mapping and deep-link policy | Provider sandbox tokens and simulator/device permission tests | Real test devices on iOS/Android, token refresh, opt-out, deep link, delivery and failure metrics | Mobile/backend owner | In-app only; push delivery not configured |
| Email delivery | Django SMTP transactional email adapter supports verification and password reset with redacted errors | Transactional SMTP/provider account, SPF/DKIM/DMARC, sender/domain, secrets, bounce/complaint handling | Local backend or provider sandbox; verify reset/verification templates | Deliver to controlled mailboxes, inspect headers, bounce handling and rate limits | Backend/operations owner | Adapter implemented; production sender/domain evidence required |
| Crash reporting | No crash-reporting SDK or provider integration found | Select approved provider, DSN/credentials, source-map/symbol upload, PII filtering and retention | Test-only event in non-production project | Release-tagged crash and Flutter/Django exception receipt with alert routing | Mobile/backend owner | Missing; provider decision required |
| Application/API monitoring | Structured Django console logging and admin health indicators exist; no central metrics/APM found | Central redacted logs, request/job IDs, latency/error metrics, tracing and dashboards | Inspect local logs and Celery task status | Alert on error rate, latency, queue age, database/storage failures and cost | Operations owner | Missing central observability |
| Uptime and alerting | No external uptime/incident integration found | Independent probes for API, web, auth and media; on-call escalation and maintenance windows | Local health endpoint checks | Multi-region/independent probes and alert acknowledgement drill | Operations owner | Missing; operational setup required |
| Android signing/distribution | Release build is fail-closed and reads `DANIVIX_RELEASE_STORE_FILE`, `_STORE_PASSWORD`, `_KEY_ALIAS`, `_KEY_PASSWORD` | CI secret store, non-debug keystore, alias/password rotation, Play signing enrollment and package ownership | Debug/local builds only; never commit keystore | Complete signed release APK/AAB, signature inspection, Play internal-track install/update | Mobile release owner | Implemented; credentials and artifact verification required |
| iOS signing/distribution | Bundle metadata and permissions exist; no distribution certificate/profile evidence in repository | Apple Developer team, bundle identifier, distribution certificate, provisioning, APNs key and App Store Connect access | Simulator/device development signing | Archive/export, TestFlight install, push and entitlement verification | Mobile release owner | Requires Apple account and physical-device evidence |
| Web hosting/domain | Flutter web build and PWA metadata exist; API URL is injected at build time | HTTPS domain, DNS, hosting/CDN, security headers, SPA fallback, `API_BASE_URL`/`WEB_BASE_URL` and CORS/CSRF origins | Local web server and CI build | Deployed smoke test, auth, deep links, cache invalidation and TLS renewal | Web/infrastructure owner | Requires deployed target |
| Security scanning | CI runs formatting, lint, type checks, tests and Django checks; no dependency/container scanner is configured | Approved SCA, secret scanning, SAST and image scanner with artifact retention and fail thresholds | Run scanners against non-production code/images | Triage findings, document exceptions and verify protected CI secrets | Security/infrastructure owner | Partial; scanning policy and execution required |
| Privileged account security | Django roles, object permissions, throttles and administrative audit records exist; no MFA enforcement/provider was found | Enforce MFA for administrators, short sessions, recovery controls, least privilege and protected CI/admin secrets | Test ordinary-user denial, role escalation prevention, lockout/recovery and audit records in staging | Independent authorization review and administrator MFA enrollment/recovery drill | Security/administration owner | Partially implemented; MFA and human security review required |
| Deployment and rollback | Docker/Compose and release runbooks exist; no production deployment was performed | Pinned images, runtime secrets, migration approval, health checks, rollback artifact and incident owner | Deploy/rollback in staging with backward-compatible migrations | Verify health, migration compatibility, rollback and post-release monitoring | Infrastructure/release owner | Requires staging/infrastructure evidence |
| Backup restoration | Runbook/checklist requirements exist; no verified restore evidence | Encrypted database/media backups, restricted restore role, retention and isolated restore environment | Restore synthetic/local backup only | Timed restore drill, row/object integrity checks, measured RPO/RTO and sign-off | Database/media owner | Not verified; non-production drill required |

## Media and access notes

Profile images and story covers are uploaded through authenticated Django
endpoints. The backend validates declared type, magic bytes and configured size
limits before writing opaque keys to private S3-compatible storage. Movie source
uploads are creator-owned, MIME/ISO-header checked and capped by
`MEDIA_UPLOAD_MAX_BYTES`; Celery creates HLS derivatives and marks an asset ready
only after manifest/object checks. Playback uses an entitlement- and
ownership-authorized `PlaybackSession`; clients do not receive raw storage keys.

Replacement and deletion behavior, object lifecycle expiration, malware scanning,
CDN token validation, legal holds and orphan cleanup still require an exercised
production storage policy. Do not expose the bucket publicly to make playback
work.

## Financial lifecycle and isolation

1. An authenticated client requests a subscription checkout with an idempotency
   key. Django validates the active product and creates a pending transaction.
2. The selected provider owns checkout and payment authorization. The client
   cannot mark the transaction successful or grant an entitlement.
3. A signed provider webhook is verified, deduplicated by provider event ID and
   processed transactionally. Only a verified success grants a server-side
   subscription entitlement; failure, pending and refund events update state
   without client authority.
4. Reconciliation must compare provider settlement exports, payment events,
   ledger entries, refunds and chargebacks. Retries must remain idempotent and
   preserve audit records.
5. Creator payouts are currently requests against eligible creator earnings.
   They do not transfer money. A provider, KYC/tax checks, review workflow,
   settlement, reversal and legal approval are still required.

The repository exposes only the sandbox provider and disables it in production
settings. No real transaction or payout was attempted during this audit.

## Safe backup restoration test plan

Restore an encrypted, point-in-time copy into an isolated non-production account
with production credentials revoked. Record restore start/end times, migration
state, row counts and representative media object hashes; run Django checks,
read-only API smoke tests and authorization checks; then destroy the isolated
resources using the infrastructure owner’s approved procedure. Capture measured
RPO/RTO and sign-off. Never point a local restore command at production.
