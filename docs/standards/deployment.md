# Deployment standard

Local Docker Compose runs API, PostgreSQL, Redis, and a Celery worker; beat is omitted until periodic work exists. Staging and production use separate accounts, databases, buckets, secrets, domains, and observability. Images are immutable, run unprivileged, and receive configuration at runtime.

Expose liveness and dependency-aware readiness checks. Emit structured, redacted logs with request/job IDs; monitor errors, latency, queues, database, storage, and cost with actionable alerts. CI builds and tests; CD deploys staging, runs smoke/migration checks, then promotes with approval. Run backward-compatible migrations before code that depends on them. Document backup restoration and rollback; rollback code immediately when safe, while data migrations use rehearsed recovery plans.
