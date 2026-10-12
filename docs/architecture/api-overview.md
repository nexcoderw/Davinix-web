# API overview

Phase 8 adds role-gated `/api/v1/admin/` resources for overview metrics, users, creators, movies, moderation, AI jobs, finance, payouts, analytics, validated settings, audit logs, and measured system health.

## Billing and monetization

Phase 7 adds plan/subscription, checkout/history, wallet/package/ledger, entitlement, creator earnings, and payout APIs under `/api/v1/`. Payment webhooks require signatures and replay protection. The sandbox completion API is development-only. Checkout creation never grants value; verified reconciliation does.

All application routes are below `/api/v1/`:

- `POST auth/register/` creates a Viewer from `full_name`, `email`, and `password`.
- `POST auth/login/` returns the user plus access and refresh JWTs.
- `POST auth/refresh/` rotates and blacklists refresh tokens.
- `POST auth/logout/` revokes the supplied refresh token.
- `GET/PATCH auth/me/` retrieves or updates the authenticated profile. Role, identity, and account-status fields are read-only.
- `POST auth/password-reset/` accepts `email` and always returns a generic `202` response.
- `POST auth/password-reset/confirm/` accepts `uid`, `token`, `password`, and `confirm_password` and consumes a valid reset link.
- `GET health/` is the versioned client health check.

Catalog routes are public and paginated: `GET genres/`, `movies/`, `movies/{id}/`, `movies/featured/`, `movies/trending/`, `movies/recommended/`, `movies/search/`, `series/{id}/seasons/`, and `seasons/{id}/episodes/`. They exclude draft, rejected, private, and unpublished content. Featured uses the editorial flag; trending sorts by view count then release date; recommended currently sorts newest first.

Authenticated viewer routes are `GET/POST me/watchlist/`, `DELETE me/watchlist/{movie_id}/`, `GET me/continue-watching/`, `PUT me/watch-progress/`, `DELETE me/watch-progress/{id}/`, and `POST playback/sessions/`. Playback verifies a published title and ready HLS asset, creates a ten-minute user-owned session, and returns an opaque manifest route. That route rechecks ownership and expiry before redirecting to a signed delivery URL. Without `MEDIA_DELIVERY_BASE_URL`, it returns `503` rather than exposing a storage key or pretending delivery is configured.

Published interactive metadata is available from `GET movies/{movie_id}/interactive/`, `GET interactive/stories/{story_id}/`, and `GET interactive/stories/{story_id}/characters/`. Authenticated session routes use `GET/POST interactive/sessions/`, session detail, character/customization patches, start, choice, current-scene, ending, and restart actions. Django owns the current scene and validates every transition. Repeating the same decision/choice is idempotent; a conflicting repeat is rejected. Scene responses contain only the current decision and its available choices, never the complete graph. Video scenes receive the existing short-lived playback-manifest URL; preview scenes explicitly return `preview_mode: true` without a fabricated media URL.

Creator-owned Studio routes use `studio/projects/` for project list/create, project detail, revisioned scripts, characters, ordered scenes, generation requests, export requests, and publication submission/status. Generation jobs have owner-scoped detail and cancellation routes. Cost-bearing requests require confirmation and an idempotency key and are disabled until billing reservations exist. `studio/publications/{id}/review/` is restricted to moderators and administrators; creators cannot approve their own work.

`GET /health/` remains the infrastructure liveness route. `/api/schema/` and `/api/docs/` expose OpenAPI.

Clients send `Authorization: Bearer <access>`. Access tokens live for 15 minutes and refresh tokens for seven days. On `401`, Flutter coordinates one refresh operation across concurrent requests, retries each request at most once, saves rotated credentials in OS secure storage, and clears authentication when refresh fails. Splash restoration validates the stored session through `auth/me/`; onboarding state is nonsensitive and stored separately in ordinary preferences.

Development password-reset messages use Django's console email backend. Run Flutter Web with `flutter run -d chrome --web-port 3000` so the default `http://localhost:3000/reset-password` link reaches the reset route. Set `EMAIL_BACKEND`, provider-specific email settings, `DEFAULT_FROM_EMAIL`, and an HTTPS `PASSWORD_RESET_URL` for staging and production. Verified Android App Links and iOS Universal Links remain required before production.

Errors use `{"code":"stable_code","detail":"human message","fields":{},"request_id":"..."}`. Future resources follow plural nouns, standard pagination/filtering, UUIDs, UTC timestamps, object permissions, and idempotency requirements for costly writes.

Community APIs expose paginated public creator profiles and their published movies, followers/following, published-movie comments and one-level replies, and visible ratings/reviews with authoritative aggregates. Authenticated users can retry follow/unfollow safely, submit or update their own review, manage their own comments, report content, and access only their own notifications and preferences. `community/moderation/{type}/{id}/` is restricted to moderators and administrators and requires a reason for every visible/hidden/removed decision.
