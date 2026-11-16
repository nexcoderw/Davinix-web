# DANIVIX current project status

Date: 2026-10-15. Owner: DANIVIX engineering.

## Executive summary

DANIVIX is now an active text-story reading and writing platform. Flutter and Next.js load published Django stories newest-first on Home, readers open complete chapter manuscripts, and authenticated members write and publish for free. Movie, series, playback, interactive-video, AI-generation, and credit foundations remain legacy code for migration and audit, not active product navigation.

The project is a substantial development and internal-testing foundation, but it is **not production-ready**. Authentication, free story writing, publication, public discovery, manuscript reading, community foundations, and several administrative APIs and screens are implemented and covered by automated tests. PostgreSQL remains authoritative and managed cover images use private object storage.

No live payment provider, paid AI provider, production email service, DRM system, production CDN, or payout provider is enabled.

## Product identity

DANIVIX uses a cinematic dark interface based on `docs/design/references/danivix-screen-storyboard.png`. Flutter presentation should continue using the shared theme, purple accents, reusable cards and controls, responsive navigation, and explicit loading, empty, offline, error, and success states.

The planned scope remains 40 mobile screens and 12 administration pages. `docs/product/screen-inventory.md` is the authoritative implementation inventory; a checked screen has an implemented UI, while an unchecked screen remains roadmap work.

## Technology and architecture

| Layer | Current technology | Responsibility |
|---|---|---|
| Mobile and web client | Flutter, Riverpod, GoRouter, Dio | Presentation, navigation, secure session handling, media controls |
| Application API | Django 5.2, Django REST Framework | Authentication, permissions, validation, business rules, OpenAPI |
| Primary data store | PostgreSQL 16 | Authoritative relational and transactional state |
| Queue and cache foundation | Redis 7 | Celery transport and future cache workloads |
| Background processing | Celery and FFmpeg | Media inspection/transcoding and asynchronous job foundation |
| Development object storage | Private S3-compatible MinIO | Source media, HLS manifests, and segments |
| Authentication | Rotating JWT access/refresh tokens | API identity with Flutter tokens stored in OS secure storage |

Django is authoritative for permissions, entitlements, story transitions, credits, moderation, and payment state. Flutter must not reproduce or bypass those rules. Media storage keys and credentials are never exposed to the client; playback uses short-lived, user-owned sessions.

## Implemented capabilities

### Authentication and onboarding

- Splash, onboarding, registration, login, logout, and password-reset screens.
- Django registration and login under `/api/v1/auth/`.
- Fifteen-minute access tokens and seven-day rotating refresh tokens.
- Coordinated token refresh and one-time request retry in Flutter.
- Secure token storage and authenticated profile restoration.
- Registration always creates a Viewer; privileged roles cannot be self-assigned.
- Development password reset uses console email.

Production email delivery and verified Android/iOS links remain release requirements.

### Active story reading and discovery

- Public published-story list ordered by publication time, newest first.
- Next.js and Flutter Home surfaces use that list for the hero and Recent Stories.
- Published-story detail exposes ordered chapters for web and Flutter readers.
- Drafts remain owner-scoped and never appear on Home.
- Account and public profiles list authored stories instead of films.
- Every member can follow and be followed; story readers can like, comment,
  message the author, and share the current story.
- Direct messages are stored in participant-isolated two-member conversations.
- Messaging opens contextually from story and profile actions instead of the
  primary navigation.

### Legacy movie catalog and discovery

- Public, paginated movie and genre APIs.
- Featured, trending, recent, and recommended collections.
- Title search and genre filtering.
- Movie details, availability metadata, seasons, and ordered episodes.
- Prior Flutter Home, Explore, Search, details, My List, and Continue Watching flows remain legacy and are not in active navigation.
- Authenticated watchlist and playback-progress persistence.
- Fictional, marked development catalog data with stable idempotent seed commands.

### Video playback and media

- Authenticated ten-minute playback sessions.
- Private HLS manifests and segments without exposing storage credentials.
- Local Django manifest rewriting and segment proxying when no delivery origin is configured.
- Flutter play, pause, seek, buffering, failure, retry, and progress restoration behavior.
- FFmpeg generation of an original 18-second synthetic H.264/AAC HLS test pattern.
- MinIO upload and verification through an idempotent development-media command.

The local backend media path has been verified through manifest and segment retrieval. Rendering on an Android emulator or physical device has not been verified.

### Interactive movie experience

- Versioned interactive stories associated with published interactive movies.
- Scenes, decisions, ordered choices, transitions, characters, customization presets, and multiple endings.
- Graph validation for start-scene ownership, missing decisions, unavailable choices, invalid cross-story transitions, cycles, unreachable scenes, unreachable endings, media readiness, and media-title ownership.
- Server-authoritative, authenticated viewer sessions.
- Atomic and retry-safe decision recording.
- Current-scene and complete decision-history restoration after interruption.
- Restart support that clears the previous path and returns to the start scene.
- Timed choices whose default is enforced by Django server time.
- Flutter entry, character selection, customization, player, decision, and ending screens.
- Interactive player controls for play, pause, seek, buffering, and retry.

The fictional story **The Last Gate** currently provides seven scenes, four decisions, nine choices, three characters, and three endings. After `seed_development_media` runs, all seven scenes use authorized synthetic HLS development media. This is a functional test fixture, not production entertainment content.

### AI Movie Studio foundation

- Creator-owned projects, revisioned scripts, characters, and structured scenes.
- Generation-job lifecycle, idempotency, quotas, cancellation, and provenance fields.
- Provider abstraction with honest unavailable and mock behavior.
- Export and publication submission foundations.
- Rights and disclosure collection with moderator review.

Real text, image, or video AI providers and production FFmpeg export are not enabled. The mobile application never calls an AI provider directly.

### Community

- Public creator profiles and published creator movies.
- Follow/unfollow with self-follow and duplicate protection.
- Followers and following lists.
- One-level movie comments and replies.
- Ratings, reviews, reporting, and authoritative aggregates.
- Recipient-isolated in-app notifications and preferences.
- Staff-controlled creator verification and audited moderation actions.

Push notifications, blocking, and complete appeals workflows remain planned.

### Billing and creator monetization foundation

- Subscription plans and server-enforced premium entitlement.
- Signed, development-only sandbox checkout workflow.
- AI credit wallets, immutable ledger concepts, packages, and reservations.
- Billing history, creator earnings records, and manual-review payout requests.
- Webhook signature and replay-protection foundation.

No real money is transferred. Live payments, app-store billing, taxes, refunds, recurring reconciliation, revenue-share policy, and payout settlement remain blocked on approved providers and policy.

### Administration and moderation

- Role- and capability-protected administration APIs.
- Overview, moderation, audit, and system-health Flutter Web screens.
- Administrative APIs for users, creators, movies, AI jobs, finance, payouts, analytics, settings, and audit history.
- Required reasons, confirmation, immutable audit records, and ordinary-user denial for sensitive actions.

Eight specialist administration interfaces still need dedicated Flutter tables and workflows. Production privileged accounts also require strong additional authentication.

## Current verified evidence

The following results were observed during the latest development work:

| Verification | Result |
|---|---|
| Django system check | Passed; no issues reported |
| Django migration drift check | Passed; no model changes detected |
| Complete backend test suite | 58 passed, 1 skipped |
| Focused interactive backend tests | 15 passed |
| Ruff lint | Passed |
| Flutter analysis | Passed; no issues reported |
| Complete Flutter test suite | 47 passed |
| Focused interactive Flutter tests | 6 passed |
| Android debug APK | Built successfully in earlier verification |
| PostgreSQL, Redis, MinIO | Running and healthy during local-stack verification |
| Django API and Celery worker | Running during local-stack verification |
| Synthetic HLS seed | Completed successfully |
| Seeded interactive graph | Valid: 7 playable scenes, 4 decisions, 3 endings |
| Physical-device journey | Not tested |
| Android emulator journey | Blocked by emulator boot failure |

The skipped backend test is the PostgreSQL concurrency case when the suite runs with the SQLite testing configuration. It must pass in PostgreSQL CI before production financial or locking guarantees are claimed.

## Android test status

The APK builds, but real Android playback is not yet verified.

The existing Pixel 6 Pro API 34 AVD was configured with 12 GB RAM on an 8 GB Intel Mac and had a large expanded userdata image. A separate lightweight API 34 AVD and an API 36 AVD were also tested. ADB could see them, but `sys.boot_completed` never reached `1`; package and activity services were unavailable, so APK installation was not possible. Evidence points to a combination of macOS Monterey/emulator compatibility, system-image feature mismatch, memory pressure, and low disk capacity rather than a DANIVIX application crash.

The recommended verification path is a physical Android device with USB debugging, connected to the same trusted LAN as the development Mac. Rebuild with `API_BASE_URL=http://<MAC_LAN_IP>:8000/api/v1`. Production builds must use HTTPS.

## Local development workflow

1. Copy `.env.example` to `.env` and replace development placeholders. Never overwrite an existing `.env`.
2. Start the stack:

   ```bash
   docker compose up --build
   ```

3. Apply migrations:

   ```bash
   docker compose exec api python manage.py migrate
   ```

4. Create or select a Creator account and install fictional data:

   ```bash
   docker compose exec api python manage.py seed_danivix_demo \
     --creator-email creator@example.com
   ```

5. Generate and attach synthetic HLS media:

   ```bash
   docker compose exec api python manage.py seed_development_media
   ```

6. Run Flutter for the target environment:

   ```bash
   cd mobile
   flutter run --dart-define=API_BASE_URL=http://10.0.2.2:8000/api/v1
   ```

Use `127.0.0.1` for an iOS simulator and the Mac's LAN address for a physical device. Do not expose the development server broadly or use HTTP in production.

## Repository and Git state

The workspace currently contains three Git repositories:

- Root: `/Users/uhiriweolivine/Desktop/Danivix`
- Backend: `/Users/uhiriweolivine/Desktop/Danivix/backend`
- Mobile: `/Users/uhiriweolivine/Desktop/Danivix/mobile`

This explains earlier `pathspec 'backend/...' did not match any files` errors: when the terminal is already inside `backend`, paths must be relative to that repository, such as `apps/interactive/validators.py`, not `backend/apps/interactive/validators.py`. From the root repository, `backend/` and `mobile/` are nested repositories and appear as repository entries rather than ordinary tracked files.

There are existing uncommitted and untracked changes in all three repositories. They must be reviewed carefully and committed from the correct repository. Project policy requires one changed file per commit. Generated Python bytecode and local databases should not be committed.

Codex must never stage, commit, push, pull, merge, rebase, reset, switch, stash, clean, or tag. The project owner performs all Git mutations manually.

## Known limitations and release blockers

### Critical

- No real-device playback or complete mobile smoke journey has passed.
- Production object storage, CDN signing, TLS, secrets, monitoring, alerting, and backup restoration are not verified.
- No approved live payment, app-store billing, payout, or AI provider integration.
- Production email and verified password-reset deep links are absent.
- Privileged-account MFA is absent.
- Legal, privacy, moderation, copyright, refund, revenue-share, and payout policies require approval.

### High priority

- Run PostgreSQL transaction/concurrency tests in CI.
- Complete creator upload-to-transcode-to-publication verification.
- Add device-level playback tests for pause, seek, buffering, interruption, and progress restoration.
- Finish the eight specialist administration interfaces.
- Add recurring subscription reconciliation and complete refund reversal behavior.
- Configure malware scanning and production media resource limits.

### Medium priority

- Add subtitles, fullscreen playback, multi-rendition adaptive HLS, thumbnails, and source cleanup.
- Add dedicated Studio scene reordering.
- Add push notifications and richer notification delivery.
- Add defensible viewing analytics and interactive path analytics.
- Reconcile older release documents whose historical blocker statements are now outdated.

## Recommended next milestone

The next milestone should be **physical-device internal playback verification and beta hardening**:

1. Connect a physical Android device and verify registration, login, profile retrieval, discovery, search, movie details, HLS rendering, pause, seek, progress restoration, interactive choices, multiple endings, and logout.
2. Capture device details, timestamps, API logs, worker logs, playback startup time, and defects using `docs/testing/internal-beta-test-plan.md`.
3. Run the concurrency suite against PostgreSQL.
4. Correct any device-only networking, lifecycle, media, or accessibility issues.
5. Update the Phase 10 readiness report and production checklist using only observed evidence.

Until that milestone passes, DANIVIX should be described as a tested development foundation, not a production-ready streaming service.

## Source-of-truth documents

- Product scope: `docs/product/product-overview.md`
- Screen inventory: `docs/product/screen-inventory.md`
- System architecture: `docs/architecture/system-overview.md`
- API behavior: `docs/architecture/api-overview.md`
- Interactive engine: `docs/architecture/interactive-story-engine.md`
- Development content: `docs/development/demo-content.md`
- Local infrastructure: `docs/infrastructure/local-stack.md`
- Media pipeline: `docs/infrastructure/media-pipeline.md`
- Testing policy: `docs/standards/testing.md`
- Internal beta plan: `docs/testing/internal-beta-test-plan.md`
- Production checklist: `docs/release/production-readiness-checklist.md`
- Contributor rules: `AGENTS.md`
