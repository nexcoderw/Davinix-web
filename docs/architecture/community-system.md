# Community system

The community domain owns public creator profiles, follows, movie discussions, ratings/reviews, reports, in-app notifications, preferences, and moderation audit records. It references the existing user and catalog models and never duplicates authentication or movie metadata.

Public reads expose only explicitly public creator fields and published, public movies. Email addresses, unpublished Studio projects, private movies, notification contents, and staff-only state are never included. Creator profile verification is read-only to creators. Profile editing is available only through the authenticated creator's `creators/me/` resource.

Follows have a database uniqueness constraint and service-level self-follow prevention. Follow and unfollow are safe to retry. Counts are computed from authoritative rows. Starting a direct conversation and sending a new private message require both members to follow each other; existing conversation history remains participant-scoped and readable after either member unfollows. Comments accept plain text up to 2,000 characters and support one reply level; reviews accept one active 1–5 rating per user/movie and optional text up to 4,000 characters. Only visible reviews contribute to aggregates.

Authenticated published-story readers send a throttled heartbeat for their
current chapter. Presence exposes only visible public-profile fields to other
authenticated readers on that exact chapter and becomes inactive after 75
seconds without a heartbeat. One row per user and story prevents duplicate-tab
inflation, and stale rows are removed during later activity. Presence responses
include both follow directions and a server-authoritative `can_message` flag;
they never expose email, session, or private reading data.

Reports create queue records but do not automatically hide or delete content. Moderator decisions require a staff role, reason, policy version, and durable `ModerationAction`. Ordinary users cannot access moderation operations.

Notifications are created from verified server-side events, have recipient-scoped uniqueness keys, honor preferences, and are queried only through the authenticated recipient. Follow, comment-reply, creator-release, and Studio publication-review events are supported. Creator-release fan-out is a Celery task; push and email notification delivery are not configured.

The reader-presence surface uses polling rather than WebSockets and supports
private one-to-one conversations rather than a shared chapter chat room. Known
limitations also include no user blocking model, no appeals UI, no admin
moderation dashboard, no cursor pagination, and no push/email delivery.
PostgreSQL CI remains required before production to validate query and
transaction behavior beyond SQLite tests.
