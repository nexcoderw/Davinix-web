# Architecture standard

Flutter calls versioned Django REST APIs. Django is the sole authority for business rules, entitlements, publication, and authorization. PostgreSQL stores relational data; Redis provides caching/task infrastructure; Celery runs asynchronous maintenance and media jobs. Media lives in S3-compatible storage, not the database; prefer signed direct uploads, then asynchronous validation/transcoding. Serve HLS through a CDN after playback authorization.

Story writing and publication are free and must never create a credit reservation, payment, generation job, or video asset. Legacy AI-generation records remain durable and auditable, but new estimates, submissions, and retries are unavailable. Interactive titles model structured scenes, choices, and branches with validated graph integrity. Start as a modular monolith with explicit app boundaries; split services only after measured scaling or isolation needs and an ADR.
