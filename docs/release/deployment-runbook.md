# Deployment runbook

1. Approve the release commit and immutable image digest through review.
2. Provision separate production PostgreSQL, Redis, object storage, CDN, email, payment, AI and monitoring accounts.
3. Load secrets from managed storage; set production settings, hosts, CORS, HTTPS URLs and provider credentials without committing them.
4. Back up the database and verify restore metadata.
5. Run checks, tests, image scans, `manage.py migrate --plan`, and migration rehearsal in staging.
6. Apply backward-compatible migrations before application promotion.
7. Deploy API and workers, then verify liveness, database readiness, Redis, Celery, storage and queue health.
8. Deploy Flutter Web/mobile artifacts through their approved channels.
9. Smoke-test authentication, catalog, entitlement denial, one sandbox/staging payment, moderation, and audit events.
10. Monitor errors, latency, queues, database saturation, storage, payment reconciliation and cost. Do not enable live payments, payouts or AI until their individual approvals are recorded.

Production deployment is manual and approval-gated; this repository does not authorize automatic deployment.
