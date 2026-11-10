# Architecture standard

Flutter calls versioned Django REST APIs. Django is the sole authority for business rules, entitlements, credits, and authorization. PostgreSQL stores relational data; Redis provides caching/task infrastructure; Celery runs video and AI jobs. Media lives in S3-compatible storage, not the database; prefer signed direct uploads, then asynchronous validation/transcoding. Serve HLS through a CDN after playback authorization.

Track AI work as durable jobs. Hide each external provider behind an interface, with no provider or API secret shipped to Flutter. Interactive titles model structured scenes, choices, and branches with validated graph integrity. Start as a modular monolith with explicit app boundaries; split services only after measured scaling or isolation needs and an ADR.
