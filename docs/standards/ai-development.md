# AI development standard

Flow: validate prompt and consent; check entitlement/credits; atomically create an AI job and reserve credits; enqueue Celery work; call a provider through an adapter; moderate and validate output; store artifacts; update status; then finalize or refund credits by policy. Mobile polls or receives status and renders results—it never calls providers directly.

Jobs have queued/running/succeeded/failed/cancelled states, correlation IDs, bounded exponential retries only for transient failures, provider-specific timeouts, and cooperative cancellation. Never double-charge retries. Track estimated/actual cost, latency, model/version, moderation decision, and sanitized failure category. Define refund rules before launch. Enforce prompt/output moderation and provenance. Set realistic progress messaging: full film generation is neither instant nor free.
