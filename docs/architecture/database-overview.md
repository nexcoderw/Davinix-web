# Database overview

Administration adds immutable audit events, unified moderation cases and decisions, and typed platform settings. Existing users, creator profiles, publications, generation jobs, billing records, and payouts remain authoritative.

Phase 7 adds plans, subscriptions, payment transactions/events, wallets, immutable ledger entries, generation reservations, packages, entitlements, earnings, and payouts. Money uses fixed-point decimals and credits use integers. Unique keys protect idempotency, row locks protect balances, and movie access type is enforced during playback authorization.

The foundation owns a UUID-based custom user and JWT revocation data. The implemented catalog domain contains `Genre`, `Movie` (movie or series), `Season`, `Episode`, `MediaAsset`, `Watchlist`, `WatchProgress`, and `PlaybackSession`. Catalog relationships use foreign keys and a `Movie.genres` many-to-many relation. Constraints enforce one title per media/progress row, unique season and episode numbers, one watchlist entry per user/movie, unique progress per user/title, and progress not exceeding duration. Public catalog queries select only published, public movies.

The interactive domain contains versioned `InteractiveStory` graphs with `StoryCharacter`, `StoryScene`, `StoryDecision`, and ordered `StoryChoice` nodes. `InteractiveSession` snapshots the story version and authoritative current scene; `SessionChoice` permits one durable choice per session/decision; `CharacterCustomization` stores only attributes allowed by the selected character configuration. Database constraints cover story versions, character names, decision ordering, positive timers, ending metadata, and duplicate session choices.

The Studio domain contains creator-owned `CreatorProject`, `ScriptDocument`, immutable `ScriptRevision`, `ProjectCharacter`, ordered `ProjectScene`, private `ProjectMediaAsset`, `GenerationJob`, `MovieExport`, and `PublicationSubmission` records. Constraints prevent duplicate scene numbers, character names, idempotency keys, and simultaneous generation for the same scene/type. Publication links into the catalog as a private movie under review.

Planned domains include richer media renditions and delivery grants, creator analytics, immutable AI credit ledgers and reservations, community, expanded moderation, subscriptions/payments, notifications, and analytics.

Relationships use explicit foreign keys and deletion policy. Money and credits use immutable ledgers plus idempotency records. Media rows store metadata/object keys, never blobs. Sensitive consent, moderation, and audit records have restricted access and explicit retention. Add models through migrations and publish an ERD before Watch MVP schema freeze.

The community domain contains `CreatorProfile`, `CreatorFollow`, `MovieComment`, `MovieReview`, `StoryReaderPresence`, `DirectCall`, `DirectCallSignal`, explicit profile/comment/review report models, `UserNotification`, `NotificationPreference`, and `ModerationAction`. Call rows hold participant and lifecycle metadata while signaling rows hold bounded WebRTC negotiation payloads; audio and video are never stored. Uniqueness constraints prevent duplicate follows, reviews, reports, and notification events. Indexed publication/moderation state supports bounded public lists, while notification indexes support recipient/unread queries.
