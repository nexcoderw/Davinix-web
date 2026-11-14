# Screen inventory

The 12 planned admin pages remain documented. Phase 1 now includes a protected Next.js administration shell and operations overview backed by Django-authoritative metrics. Overview, moderation, audit logs, and system health also have Flutter Web screens; user, creator, movie, AI monitoring, finance, payout, analytics, and settings remain API/Django Admin foundations pending complete dedicated screens.

Phase 7 retains subscription plans and management, sandbox checkout status, creator earnings and payouts, billing history, and premium access handling. AI credits are retired and are not an active product surface.

This inventory is the planned product scope. A checked item has an implemented UI; an unchecked item remains roadmap work and must not be described as live. Backend availability is noted separately where necessary. The official visual reference is `../design/references/danivix-screen-storyboard.png`.

## Mobile application — 40 screens

### Authentication

1. [x] Splash
2. [x] Onboarding
3. [x] Sign Up
4. [x] Login
5. [x] Forgot Password — API, one-use web verification code, reset-link fallback, and development email delivery implemented; production provider and verified app links remain planned

### Streaming and discovery

6. [x] Home — API-backed featured, trending, and Continue Watching sections
7. [x] Explore — catalog grid, title search, and genre filtering; advanced paging controls remain planned
8. [x] Search — debounced server search; suggestions and recent searches remain planned
9. [x] Search Results — initial responsive results and empty/error states; advanced filters remain planned
10. [x] Movie Details
11. [x] Movie Player — authenticated HLS, seek, resume, progress, and errors; fullscreen/subtitle controls remain planned
12. [x] Episode List — season and ordered episode metadata; episode playback remains planned
13. [x] Watch History — implemented as Continue Watching; completed-history view remains planned
14. [x] Watchlist

### Interactive movies

15. [x] Enter Movie — start and server-restored resume state
16. [x] Character Selection — available story roles only
17. [x] Character Customization — validated preset metadata; no generated likeness video
18. [x] Interactive Movie Player — authorized HLS or labeled development preview; fullscreen remains planned
19. [x] Decision Screen — server-authoritative choices and optional countdown
20. [x] Story Ending — recorded path, replay, and return navigation

### Free story writing

21. [x] Writing Dashboard — owner-scoped drafts and published-story list
22. [x] Create Story — free private draft creation connected to Django
23. [x] Story Editor — chapter selection and editing
24. [x] Add Chapter — append an ordered chapter to a draft
25. [x] Save Chapter — persist chapter title and content
26. [x] Publish Story — validated direct publication with no credits
27. [ ] Story Preview — mobile manuscript preview remains roadmap work
28. [ ] Revision History — immutable draft revisions remain roadmap work

### Community

29. [x] Creator Profile — public information, verified state, counts, follow action, and creator management
30. [x] Followers and Following — paginated backend lists with search and profile navigation
31. [x] Comments — published-movie discussion with one-level replies and reporting foundation
32. [x] Notifications — recipient-isolated in-app list, unread badge, read actions, and preferences API
33. [x] Movie Ratings — 1–5 star input, review upsert, visible aggregates, and reporting foundation

### Profile

34. [ ] My Profile
35. [ ] Edit Profile
36. [ ] Settings
37. [ ] Help and Support

### Monetization

38. [ ] Subscription Plans
39. [ ] Creator Earnings
40. [ ] Payment History

Reusable loading, offline, recoverable error, empty, and success states are required for every asynchronous screen; they are not counted as separate product screens.

## Admin dashboard — 12 pages

The protected Next.js dashboard foundation is implemented. Phase 2 also
implements the Stories library and editor as the first portion of Catalog
Management. Staff authorization is always enforced by Django and never inferred
from mobile or web UI state. Sidebar destinations that still display foundation
empty states remain roadmap surfaces rather than implemented management tools.

1. [x] Operations Overview — protected Next.js shell, user/story/episode totals, audited recent activity, and responsive loading/error/empty states
2. [ ] User and Role Management
3. [ ] Creator Management
4. [ ] Catalog Management — text-story list/create/edit/preview and audited publication lifecycle implemented; movie, series, episode, category, and managed-image tools remain roadmap
5. [ ] Media Processing Monitor
6. [ ] Moderation Queue
7. [ ] Moderation Evidence Review
8. [ ] Moderation Decisions
9. [ ] Appeals
10. [ ] Legacy Job Audit
11. [ ] Payments and Subscriptions
12. [ ] Audit History and Platform Configuration
