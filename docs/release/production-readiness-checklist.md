# Production readiness checklist

Status values are evidence-based: **Verified**, **Implemented but not externally
verified**, **Requires credentials**, **Requires infrastructure**, **Requires
physical-device testing**, **Requires human/legal review**, or **Blocked**.
Repository-side integration details are catalogued in
[`external-services-inventory.md`](external-services-inventory.md).

## Application and API

| Requirement | Status | Evidence / owner action |
| --- | --- | --- |
| Django checks, migration drift, Ruff and backend tests | Verified | Existing CI and project readiness evidence; rerun in release CI before promotion. Backend owner. |
| Flutter analysis, formatting and tests | Verified | `flutter analyze` passed; `flutter test` passed with 166 tests; Dart formatting and diff checks passed. Mobile owner. |
| API authentication and entitlement authority | Implemented but not externally verified | JWT rotation/revocation and server-side entitlement checks are covered in code/tests; verify against deployed HTTPS API. Backend owner. |
| Media upload validation and authorization | Implemented but not externally verified | Authenticated owner-scoped uploads, magic-byte/type and size checks, private opaque storage keys and playback sessions exist. Exercise with production storage/CDN. Media owner. |
| AI provider, moderation, cost controls and artifact storage | Blocked | Provider and production processing policy are not configured. Product/backend owner. |

## External services and operations

| Requirement | Status | Evidence / owner action |
| --- | --- | --- |
| PostgreSQL, Redis and Celery production smoke/load tests | Requires infrastructure | Run against isolated staging with queue, dependency and concurrency evidence. Infrastructure owner. |
| Object storage, CDN, TLS, DNS and CORS/CSRF | Implemented but not externally verified / Requires infrastructure | R2-compatible S3 configuration, short-lived presigned helpers and fail-closed production bucket creation are implemented. The 2026-12-15 environment check found only local MinIO-style settings and no R2 endpoint or staging credentials; no real R2 operation was attempted. Configure private staging/production buckets, CDN authorization, domains and certificates; verify signed/expired/unauthorized media access. Media/infrastructure owner. |
| Email delivery | Implemented but not externally verified | SMTP transactional adapter and redacted failure handling exist; configure sender authentication and deliver controlled verification/reset messages. Operations owner. |
| Push notifications | Blocked | In-app notifications/preferences and Celery fan-out exist; no device-token registry or APNs/FCM provider is configured. Mobile/backend owner. |
| Crash reporting, metrics, tracing and central logs | Blocked | No crash SDK or central observability provider was found. Select an approved provider and configure redaction/alerts. Operations owner. |
| Uptime monitoring and incident alerting | Requires infrastructure | Configure independent API/web/media probes and on-call escalation. Operations owner. |
| Privileged account security and MFA | Requires human/legal review | Backend role/object permissions and audit records exist, but no MFA enforcement/provider evidence was found. Security/administration owner. |
| Encrypted backups and restore drill | Requires infrastructure | Restore a non-production copy, measure RPO/RTO and verify database/media integrity. Database/media owner. |
| Dependency, secret, SAST and container scanning | Implemented but not externally verified | CI has quality checks but no complete scanner policy; add approved scanners and triage thresholds. Security owner. |

## Money, creators and compliance

| Requirement | Status | Evidence / owner action |
| --- | --- | --- |
| Subscription checkout and entitlement grant | Implemented but not externally verified | Sandbox adapter uses signed, deduplicated webhooks and idempotency; production provider credentials and certification are absent. Finance/backend owner. |
| Refunds, chargebacks and reconciliation | Blocked | State handling exists, but provider settlement exports, refund permissions and reconciliation controls are not configured or tested. Finance owner. |
| Creator earnings and payouts | Blocked | Payout requests only reserve eligible balances; no transfer provider, settlement or reversal exists. Finance/backend owner. |
| Tax, KYC/KYB and identity verification | Requires human/legal review | No provider is selected. Obtain jurisdictional and platform compliance approval before payouts. Legal/finance owner. |
| App-store compliance and consumer terms | Requires human/legal review | Store, privacy, refund and creator agreements require review and account submission. Legal/release owner. |

## Release targets

| Target | Status | Evidence / owner action |
| --- | --- | --- |
| Android signing | Implemented but not externally verified / Requires credentials | Release no longer uses the debug key. Supply `DANIVIX_RELEASE_STORE_FILE`, `_STORE_PASSWORD`, `_KEY_ALIAS`, and `_KEY_PASSWORD` through CI secrets. Mobile release owner. |
| Android release APK/AAB | Blocked | `flutter build apk --release` stalled in Gradle and exited 130 after 124 seconds; no artifact was accepted. Re-run on a provisioned build runner and inspect the signed artifact. |
| iOS signing/distribution | Requires credentials / physical-device testing | Apple distribution certificate, provisioning, APNs key and TestFlight evidence are absent. Mobile release owner. |
| Web release | Requires infrastructure | Danivix PWA metadata is configured. The prior web WASM dry run emitted an unexpected failure during an interrupted build; deploy and verify HTTPS, SPA fallback, auth and deep links. Web owner. |
| Database migrations and rollback | Implemented but not externally verified | Migration checks exist; rehearse backward-compatible deployment and rollback with a staging snapshot. Backend/infrastructure owner. |

## Release evidence recorded 2026-12-15

- Tooling: Flutter/Dart commands ran from the repository’s configured Flutter
  SDK; exact SDK and Gradle versions must be captured by the release runner.
- `flutter analyze`: passed with no issues.
- `flutter test`: all 166 tests passed.
- `dart format --output=none --set-exit-if-changed lib test`: passed; 0 files changed.
- `git diff --check`: passed.
- Android Gradle configuration accepted the new signing configuration, but task
  discovery stalled in the local environment. The release APK attempt was
  stopped after 124 seconds with exit code 130 and produced no verified APK.
- Web release compilation was interrupted during the WASM dry-run stage and is
  not counted as a verified artifact.
- No production credentials, real payment transactions, payouts, deployments or
  destructive restore operations were performed.

## Launch decision

**NOT READY.** The application is code- and test-validated, but production launch
requires accountable owners and observed evidence for signing, deployed targets,
media/CDN, payments/refunds, creator compliance, push delivery, monitoring,
backups/restoration and security scanning.
