# API overview

Phase 8 adds role-gated `/api/v1/admin/` resources for overview metrics, users, creators, movies, moderation, AI jobs, finance, payouts, analytics, validated settings, audit logs, and measured system health.

`GET admin/access/` is the full-dashboard authorization handshake for the Next.js admin shell. `GET admin/overview/` includes authoritative user, text-story, published/draft story, and episode totals plus recent immutable audit events. Both remain protected by Django administrative permissions; the client-side shell is not an authorization boundary.

Phase 2 story administration uses `GET/POST admin/stories/`,
`GET/PATCH/DELETE admin/stories/{id}/`, `GET admin/stories/options/`, and the
audited `POST admin/stories/{id}/{publish|unpublish|archive}/` transitions. List
reads support `page`, `page_size`, `search`, `status`, `genre`, `story_type`, and
allowlisted ordering. Every route requires the Django content capability;
publish, unpublish, archive, and delete require an explicit reason and create an
immutable audit event. Published metadata cannot be patched directly.

## Billing and monetization

Phase 7 adds plan/subscription, checkout/history, entitlement, creator earnings, and payout APIs under `/api/v1/`. Legacy wallet/package/ledger resources remain for historical accounting but are not exposed by active clients. Payment webhooks require signatures and replay protection. The sandbox completion API is development-only. Checkout creation never grants value; verified reconciliation does.

All application routes are below `/api/v1/`:

- `POST auth/register/` creates an unverified Viewer from `full_name`, `email`, and `password`, then requests a signed email-verification link through Django's configured email backend.
- `POST auth/email-verification/confirm/` consumes a signed, email-bound, expiring verification token once.
- `POST auth/email-verification/resend/` accepts `email`, is throttled, and always returns a generic `202` for valid input.
- `POST auth/login/` returns the user plus access and refresh JWTs only after email verification.
- `POST auth/refresh/` rotates and blacklists refresh tokens.
- `POST auth/logout/` revokes the supplied refresh token.
- `GET/PATCH auth/me/` retrieves or updates the authenticated profile. Role, identity, and account-status fields are read-only.
- `POST auth/me/profile-image/` accepts an authenticated JPEG, PNG, or WebP avatar or cover upload, validates its content and size, stores it in managed media storage, and returns the updated profile. `GET auth/profile-images/{user_id}/{kind}/` serves the public profile image.
- `POST auth/password-reset/` accepts `email`, always returns a generic `202` response, and emails both a six-digit verification code and the backward-compatible one-time reset link when the account is eligible.
- `POST auth/password-reset/verify-code/` accepts `email` plus the six-digit `code` and returns a signed, short-lived reset ticket after successful verification. Codes are hashed at rest, expire after one minute by default, and allow no more than five failed attempts.
- `POST auth/password-reset/confirm/` accepts either the verified `reset_token`, or the backward-compatible `uid` plus `token`, together with `password` and `confirm_password`. Reset tickets expire after one minute, and the underlying challenge is consumed after a successful reset so neither the ticket nor code can be reused.
- `GET health/` is the versioned client health check.

Catalog routes are public and paginated: `GET genres/`, `movies/`, `movies/{id}/`, `movies/featured/`, `movies/trending/`, `movies/recent/`, `movies/recommended/`, `movies/search/`, `series/{id}/seasons/`, and `seasons/{id}/episodes/`. They exclude draft, rejected, private, and unpublished content. Featured uses the editorial flag; trending sorts by view count then release date; recent sorts by creation time; recommended currently sorts newest first. Movie responses expose an `is_playable` boolean derived from a ready HLS asset without exposing private storage keys.

Authenticated viewer routes are `GET/POST me/watchlist/`, `DELETE me/watchlist/{movie_id}/`, `GET me/continue-watching/`, `PUT me/watch-progress/`, `DELETE me/watch-progress/{id}/`, and `POST playback/sessions/`. Playback verifies a published title and ready HLS asset, creates a ten-minute user-owned session, and returns an opaque manifest route. With `MEDIA_DELIVERY_BASE_URL`, the manifest route redirects to the configured signed delivery service. Local development reads the private manifest, rewrites segment references to user-scoped API routes, and streams each authorized segment through Django so bearer credentials are never forwarded to object storage.

Published interactive metadata is available from `GET movies/{movie_id}/interactive/`, `GET interactive/stories/{story_id}/`, and `GET interactive/stories/{story_id}/characters/`. Authenticated session routes use `GET/POST interactive/sessions/`, session detail, character/customization patches, start, choice, current-scene, ending, and restart actions. Django owns the current scene and validates every transition. Repeating the same decision/choice is idempotent; a conflicting repeat is rejected. Scene responses contain only the current decision and its available choices, never the complete graph. Video scenes receive the existing short-lived playback-manifest URL; preview scenes explicitly return `preview_mode: true` without a fabricated media URL.

Free prose publishing uses owner-scoped `me/stories/` resources with nested
chapter CRUD, atomic chapter reordering, and an explicit publish action. Drafts
are private; `stories/` and `stories/{id}/` expose published text only. These
operations never invoke billing, credits, AI generation, Studio exports, or the
movie catalog. Published text stories are currently immutable and cannot be
unpublished. `POST me/stories/{id}/cover/` accepts a validated managed image
upload for an owned draft; clients never submit external cover URLs.

Authenticated co-reading uses
`POST stories/{story_id}/chapters/{chapter_id}/presence/` as a throttled
heartbeat and returns only active readers on that published chapter. Direct
conversation creation and message submission require mutual follows; Django
recalculates that permission on every write.

Active web and Flutter Home clients use `GET stories/` as the authoritative,
newest-publication-first discovery collection. `GET stories/{id}/` returns the
published manuscript with ordered chapters for the reader. Drafts never appear
in either public response. Story search, reading progress, and saved-story APIs
remain roadmap work; clients must not fabricate those collections.

Story community APIs use `stories/{id}/likes/` and `stories/{id}/comments/`.
Likes are unique per member and retry-safe; comments are visible only for
published stories. Every authenticated member may create a profile through
`creators/me/`, follow another profile, and list its published stories through
`creators/{id}/stories/`. Direct conversations use `me/conversations/` and
nested `messages/`; Django verifies the requesting user is one of the two
participants for every read and write. One-to-one calls use `me/calls/`,
`me/calls/incoming/`, participant-scoped call detail and signaling, and the
`accept`, `reject`, and `end` actions. Starting or accepting a call requires
mutual follows; only call participants can access its state or WebRTC signals.
Community safe reads do not consume the mutation throttle. Authenticated likes,
comments, follows, reports, and messages share the configurable
`COMMUNITY_WRITE_THROTTLE_RATE`, which defaults to 300 writes per hour.

Creator-owned Studio records are legacy. New generation submissions, estimates, and retries return HTTP 410 with `code: writing_only`; active clients do not expose project, export, or movie-publication workflows. Existing job detail and cancellation routes remain owner-scoped for recovery. `studio/publications/{id}/review/` remains restricted to moderators and administrators for historical submissions.

The Phase 5 web Studio can link a project to an owned free-text story without
changing the source. It can also create one linked free-text draft from the
saved screenplay through `POST studio/projects/{project_id}/text-story/`;
retries return the same draft and never invoke billing, AI, or media services.
The conversion path is the only supported forward migration from Studio into
active creation. It creates no job, media, export, payment, or credit mutation.

`GET /health/` remains the infrastructure liveness route. `/api/schema/` and `/api/docs/` expose OpenAPI.

Clients send `Authorization: Bearer <access>`. Access tokens live for 15 minutes and refresh tokens for seven days. On `401`, Flutter coordinates one refresh operation across concurrent requests, retries each request at most once, saves rotated credentials in OS secure storage, and clears authentication when refresh fails. Splash restoration validates the stored session through `auth/me/`; onboarding state is nonsensitive and stored separately in ordinary preferences.

Transactional verification and password-reset messages use Django's native SMTP backend with authenticated Gmail STARTTLS on port 587. Configure `EMAIL_HOST_USER`, `EMAIL_HOST_PASSWORD`, `DEFAULT_FROM_EMAIL`, and an HTTPS `FRONTEND_URL`; reset links use `FRONTEND_URL/reset-password` unless `PASSWORD_RESET_URL` is explicitly overridden for a mobile deep-link deployment. SMTP failures remain provider-neutral at the API boundary and never expose credentials. The Next.js forgot-password screen also accepts the emailed six-digit code. Verified Android App Links and iOS Universal Links remain required before production.

Errors use `{"code":"stable_code","detail":"human message","fields":{},"request_id":"..."}`. Future resources follow plural nouns, standard pagination/filtering, UUIDs, UTC timestamps, object permissions, and idempotency requirements for costly writes.

Community APIs expose paginated public creator profiles and their published movies, followers/following, published-movie comments and one-level replies, and visible ratings/reviews with authoritative aggregates. Follower rows identify a visible creator profile when that member is followable and report the requesting user's current follow state; members without a public creator profile remain visible but are not presented as followable creators. Authenticated users can retry follow/unfollow safely, submit or update their own review, manage their own comments, report content, and access only their own notifications and preferences. `community/moderation/{type}/{id}/` is restricted to moderators and administrators and requires a reason for every visible/hidden/removed decision.

## Web API parity

The Next.js application consumes the same Django REST contracts as Flutter. Public catalog reads are performed by server components. Authenticated library, watch-progress, community, profile, notification, subscription, creator-finance, writing, and read-only staff operations pass through narrow same-origin route handlers that keep JWTs in HttpOnly cookies, enforce CSRF on writes, validate UUID path parameters, and allowlist both query parameters and request fields. Django remains authoritative for roles, ownership, visibility, prices, entitlements, publication state, payment state, moderation, and payouts.

The browser never receives a general-purpose backend proxy. Payment webhooks, provider callbacks, and the development-only sandbox completion endpoint are deliberately excluded. Checkout creation can return a provider URL, but value is granted only after backend verification and reconciliation. Unsupported API paths fail closed rather than being forwarded.
