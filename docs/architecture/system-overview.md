# System overview

Flutter is the presentation client, not an authority. It talks over TLS to Django REST `/api/v1`; Django authenticates JWTs, enforces permissions/entitlements, and commits PostgreSQL state. Django issues short-lived upload/playback grants for S3-compatible storage and CDN delivery. Redis backs caches and Celery transport. Workers process media and AI tasks and persist durable status/results.

Deployment starts as a modular monolith plus worker processes. External AI, payment, email, storage, and CDN vendors sit behind service adapters. Requests and jobs carry correlation IDs into redacted logs/metrics. Failure of an external provider must degrade its feature without bypassing credit settlement or destabilizing playback/authentication.
