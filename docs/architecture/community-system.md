# Community system

The community domain owns public creator profiles, follows, movie discussions, ratings/reviews, reports, in-app notifications, preferences, and moderation audit records. It references the existing user and catalog models and never duplicates authentication or movie metadata.

Public reads expose only explicitly public creator fields and published, public movies. Email addresses, unpublished Studio projects, private movies, notification contents, and staff-only state are never included. Creator profile verification is read-only to creators. Profile editing is available only through the authenticated creator's `creators/me/` resource.

Follows have a database uniqueness constraint and service-level self-follow prevention. Follow and unfollow are safe to retry. Counts are computed from authoritative rows. Comments accept plain text up to 2,000 characters and support one reply level; reviews accept one active 1–5 rating per user/movie and optional text up to 4,000 characters. Only visible reviews contribute to aggregates.

Reports create queue records but do not automatically hide or delete content. Moderator decisions require a staff role, reason, policy version, and durable `ModerationAction`. Ordinary users cannot access moderation operations.

Notifications are created from verified server-side events, have recipient-scoped uniqueness keys, honor preferences, and are queried only through the authenticated recipient. Follow, comment-reply, creator-release, and Studio publication-review events are supported. Creator-release fan-out is a Celery task; push and email notification delivery are not configured.

Known limitations include URL-based avatar/cover editing instead of signed uploads, no user blocking model, no appeals UI, no admin moderation dashboard, no cursor pagination, and no push/email delivery. PostgreSQL CI remains required before production to validate query and transaction behavior beyond SQLite tests.
