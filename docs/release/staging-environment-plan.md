# Danivix staging environment plan

This is a preparation plan, not a deployment approval. Cloudflare R2 is now the
selected media provider for the next integration stage; the remaining providers
below are candidates only. No account, credential, webhook, payment method, or
production endpoint has been created.

## 1. Current architecture

Danivix is a modular Django REST backend with PostgreSQL as the authority,
Redis/Celery for asynchronous work, and a Flutter client for Android, iOS and
web. Local Compose provides PostgreSQL, Redis, the API, a worker and private
MinIO storage. The backend already uses an S3-compatible adapter, private opaque
media keys, authenticated playback sessions, SMTP transactional email, a
sandbox-only payment adapter, and recipient-scoped in-app notifications.

The current code deliberately keeps external provider credentials on the
backend. Flutter receives API and web origins through build-time configuration;
it must never receive payment secrets, storage secret keys, email API keys,
Firebase server credentials, or monitoring write secrets.

## 2. Existing integrations and gaps

| Area | Current implementation | Stage 1 conclusion |
| --- | --- | --- |
| Payments | Provider-neutral interface with sandbox checkout, signed webhook verification, event deduplication, idempotency and server-side entitlement grants | Keep the abstraction; evaluate Flutterwave behind a new adapter only after business approval |
| Creator payouts | Eligible-balance and payout-request records; no transfer is executed | Do not call a transfer API until KYC/tax, review and marketplace approval exist |
| Media | `boto3` S3-compatible storage, upload validation, private keys, Celery FFmpeg/HLS processing and playback sessions | Cloudflare R2 selected; configure isolated staging bucket and prove endpoint/signing/CDN behavior before production |
| Email | Django SMTP transactional delivery for verification and password reset | Resend is a candidate backend adapter; Brevo remains an alternative; preserve a provider-neutral service |
| Notifications | In-app notification records, preferences and Celery fan-out; no device-token registry or push SDK | FCM is a candidate; requires mobile registration, backend token storage and platform setup |
| Monitoring | Console logging and admin health indicators; no crash/APM provider | Sentry is a candidate; requires PII filtering, release tagging and alert ownership |

## 3. Candidate provider assessment

### Flutterwave: payments and payouts

Flutterwave is a plausible candidate for Rwanda collections: its current
documentation lists RWF card and `mobilemoneyrwanda` collection, with MTN and
Airtel mobile-money operators. Its payout documentation also lists Rwanda bank
and mobile-money transfers. These facts do not establish account eligibility,
merchant approval, settlement terms, refund guarantees, or marketplace/payout
approval for Danivix.

Required backend work in a later stage:

- Add a Flutterwave adapter implementing the existing checkout/provider
  boundary; keep the sandbox adapter for tests.
- Verify webhook signatures using the provider’s current scheme, persist the
  provider event identifier, enforce replay/idempotency protection, and map
  pending/succeeded/failed/refunded states without client authority.
- Confirm RWF collections for cards, MTN and Airtel; test timeout, duplicate,
  pending, failed and refund events.
- Obtain explicit confirmation that creator marketplace payouts/transfers are
  approved for the business model, including beneficiary onboarding, KYC/KYB,
  tax, sanctions, settlement and reversal procedures. Ordinary transfers are
  not evidence of a complete creator payout platform.

The Flutter client should only receive a checkout reference or provider-hosted
checkout result. It must never hold the secret key or grant an entitlement.

### Cloudflare R2: selected media storage and CDN

R2 exposes an S3-compatible API and supports server-generated presigned GET,
PUT, HEAD and DELETE URLs. Its current documentation notes that presigned URLs
use the R2 S3 endpoint and are not supported through custom domains. That is
important for Danivix: retain backend authorization and use a controlled CDN or
tokenized delivery path rather than assuming a custom-domain URL is equivalent
to a private signed URL.

The repository now supports R2 account-derived endpoints, region `auto`,
server-only presigned PUT/GET helpers, configurable expirations, and
fail-closed bucket creation outside local development. This is code support, not
Cloudflare configuration or connectivity evidence.

Required staging work:

- Point only the staging `MEDIA_STORAGE_*` variables at a staging R2 bucket.
- Exercise upload, magic-byte validation, worker processing, manifest/segment
  access, replacement, deletion and expired authorization.
- Confirm bucket encryption, least-privilege API tokens, lifecycle rules,
  access logs, CORS, egress/caching costs and CDN token validation.
- Keep MinIO as the local development implementation and do not migrate the
  repository default without measured evidence.

### Resend (alternative: Brevo): transactional email

Resend is a candidate for the existing provider-neutral email service because
it offers API delivery, domain authentication, delivery events and webhooks.
Brevo is a viable alternative if its account, regional deliverability, pricing
or template requirements fit better. Neither is selected yet.

Required staging work:

- Configure a staging-only sending domain and API key in backend secret storage.
- Add a provider adapter without changing verification/reset business logic.
- Verify domain authentication, template rendering, bounce/complaint handling,
  webhook authenticity, redacted logs and rate limits.
- Use a separate production domain/key; never share staging credentials.

### Firebase Cloud Messaging: push notifications

FCM is compatible with Flutter Android, iOS and web targets, but it requires
platform registration and APNs configuration for Apple delivery. The repository
currently has no Firebase project files, device-token model, token refresh path,
or push delivery worker.

Required staging work:

- Create a separate Firebase staging project and register each application ID.
- Add `firebase_core`/`firebase_messaging` only after approval; use FlutterFire
  configuration per environment and keep generated non-secret app identifiers
  separate from server credentials.
- Register, rotate and revoke device tokens on the backend; honor notification
  preferences and deep-link destinations.
- Configure APNs credentials for iOS and a web VAPID key where web push is in
  scope. Test permission denial, token refresh, foreground/background delivery
  and logout revocation on physical devices.

### Sentry: error monitoring

Sentry is a candidate for Flutter and Django exception monitoring. It is not
integrated today. A staging project must be separate from production and must
filter tokens, email addresses, message contents, payment metadata and storage
URLs before transmission.

Required staging work:

- Configure a staging DSN through runtime/build secret management, release
  identifiers and source-map/symbol upload in CI.
- Capture a deliberate test exception, verify environment/release tags and
  alert routing, then confirm sensitive fields are absent.
- Define retention, access roles, issue ownership and error-rate/latency alert
  thresholds before production enablement.

## 4. Environment separation

Use separate deployment, database, Redis, bucket, provider projects, domains,
credentials and monitoring projects for `staging` and `production`. A staging
deployment must reject production-looking credentials and production origins at
the deployment boundary. Production settings must reject debug mode, require a
real secret, require HTTPS origins and disable sandbox payment routes.

Recommended configuration flow:

1. CI builds an immutable image/artifact from reviewed source.
2. The staging deploy job injects staging secrets from managed secret storage;
   no secret is written to the repository or Flutter bundle.
3. Staging runs migrations using an approved backward-compatible plan, then
   performs health and smoke checks.
4. Promotion requires the exact image digest, test evidence and explicit owner
   approval. Production injects a different secret set and domains.
5. Rollback redeploys the last verified immutable artifact. Data migrations use
   a reviewed forward-recovery plan rather than an unsafe reverse migration.

## 5. Environment variable inventory

Names below follow the repository’s existing Django/Flutter conventions. Values
are placeholders only and must be supplied through managed secret storage.

### Existing core variables

`DJANGO_SECRET_KEY`, `DJANGO_DEBUG`, `DJANGO_ALLOWED_HOSTS`,
`DATABASE_URL`, `REDIS_URL`, `CORS_ALLOWED_ORIGINS`, `FRONTEND_URL`,
`PASSWORD_RESET_URL`, `MEDIA_STORAGE_ENDPOINT_URL`,
`MEDIA_STORAGE_PUBLIC_ENDPOINT_URL`, `MEDIA_STORAGE_ACCESS_KEY`,
`MEDIA_STORAGE_SECRET_KEY`, `MEDIA_STORAGE_BUCKET`, `MEDIA_STORAGE_REGION`,
`MEDIA_DELIVERY_BASE_URL`, `EMAIL_BACKEND`, `EMAIL_HOST`, `EMAIL_PORT`,
`EMAIL_USE_TLS`, `EMAIL_HOST_USER`, `EMAIL_HOST_PASSWORD`,
`DEFAULT_FROM_EMAIL`, and `PAYMENT_SANDBOX_ENABLED`.

### Proposed provider-specific variables (not yet implemented)

| Candidate | Backend-only variables / identifiers | Client-visible configuration |
| --- | --- | --- |
| Flutterwave | `FLW_SECRET_KEY`, `FLW_WEBHOOK_SECRET`, `FLW_ENCRYPTION_KEY`, environment/account identifier, product references | Only provider-hosted checkout reference or public key if the approved flow needs one; never `FLW_SECRET_KEY` |
| Cloudflare R2 | `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`, `R2_ENDPOINT_URL`, `R2_PUBLIC_DOMAIN` or controlled delivery origin | None; use API-issued short-lived media URLs only |
| Resend/Brevo | `EMAIL_PROVIDER`, `RESEND_API_KEY` or provider-equivalent, `EMAIL_FROM_ADDRESS`, webhook signing secret | None |
| FCM | `FCM_PROJECT_ID`, server credential or workload identity, `FCM_WEBHOOK/DELIVERY` settings | Firebase app configuration and public web VAPID key where required; no server credential |
| Sentry | `SENTRY_DSN` (staging and production separately), release/environment names, upload auth in CI | Public client DSN only if approved and filtered; no upload token |

These names require provider documentation and account-owner approval before
code integration. They are not added to `.env.example` until a provider is
selected, because adding unused secret names can create false configuration
confidence.

## 6. Required external accounts and approvals

- Separate staging and production hosting, PostgreSQL, Redis and object-storage
  accounts or projects.
- Flutterwave merchant approval for RWF collections and separate confirmation
  for creator marketplace payouts/transfers, refunds and settlement reporting.
- Cloudflare account, R2 bucket/API token, custom domain/CDN policy and egress
  budget approval.
- Resend or Brevo verified sending domains and transactional-email policy.
- Firebase staging/production projects, Android/iOS registrations, APNs key and
  web VAPID configuration if web push is included.
- Sentry staging/production projects, privacy review and on-call ownership.
- Android Play signing, Apple Developer/App Store Connect, DNS/TLS and CI secret
  management accounts.
- Legal/finance approval for tax, KYC/KYB, refunds, consumer terms and creator
  payout obligations.

## 7. Integration order and testing strategy

1. Establish staging/production secret and origin separation.
2. Validate storage/CDN behavior with non-sensitive synthetic media.
3. Add and verify transactional email provider delivery.
4. Add device-token registration and FCM delivery on physical staging devices.
5. Add Sentry with redaction and deliberate staging exceptions.
6. Integrate Flutterwave collections in sandbox and run webhook/idempotency/
   refund/reconciliation tests.
7. Treat creator payout as a separate compliance project; do not activate it
   with collection approval alone.
8. Verify backups, restoration, deployment, signed artifacts and rollback.

Every stage requires automated tests plus an evidence record containing the
environment, artifact/image digest, timestamps, test accounts, provider event
IDs where applicable, observed result and owner sign-off. Never use real cards,
real creator funds, production personal data or production credentials in
staging.

## 8. Cost, security and blockers

Cost decisions must include payment collection/transfer fees, R2 storage and
egress, email volume, Firebase usage, Sentry event volume, database/Redis
capacity, backup retention and CDN requests. These are estimates until account
quotes and expected traffic are approved.

Security requirements are least-privilege credentials, rotation, HTTPS, private
media by default, signed webhook verification, idempotency, redacted logs,
separate project access, MFA for operators, dependency scanning and tested
restore/rollback procedures.

Outstanding decisions are provider selection, Flutterwave marketplace approval,
R2 delivery design, email provider/domain, FCM scope for web, Sentry retention,
staging hosting ownership, target RPO/RTO and the accountable on-call owner.

No external provider is connected or operational as a result of this plan.
