# Internal beta runbook

1. Provision isolated beta database, Redis, storage bucket, secrets, domain, TLS, email, and monitoring.
2. Use `config.settings.internal_beta`; confirm mock AI labeling and sandbox-only payments.
3. Build images, validate Compose, run migrations, and verify API/worker/storage health.
4. Generate an original synthetic clip with FFmpeg or use licensed media; upload through the authenticated API and wait for a ready HLS asset.
5. Test authorized and unauthorized manifest/segment requests, expiration, and actual Flutter playback.
6. Run PostgreSQL concurrency and full regression tests.
7. Enroll staff in an approved MFA system or keep the console inaccessible and treat beta as blocked.
8. Execute the internal beta journey on Web, emulator, and a physical device; record evidence.
9. Admit named testers only after sign-off. Keep payments sandboxed and payouts manual-review only.

Rollback by disabling uploads/playback feature access, stopping workers, preserving source objects and job records, and redeploying the last verified image. Never delete volumes as rollback.
