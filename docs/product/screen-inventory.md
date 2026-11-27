# Screen inventory

The 12 planned admin pages remain documented. Phase 1 now includes a protected Next.js administration shell and operations overview backed by Django-authoritative metrics. Overview, moderation, audit logs, and system health also have Flutter Web screens; user, creator, movie, AI monitoring, finance, payout, analytics, and settings remain API/Django Admin foundations pending complete dedicated screens.

Phase 7 retains subscription plans and management, sandbox checkout status, creator earnings and payouts, billing history, and premium access handling. AI credits are retired and are not an active product surface.

This inventory is the planned product scope. A checked item has an implemented UI; an unchecked item remains roadmap work and must not be described as live. Backend availability is noted separately where necessary. The official visual reference is `../design/references/danivix-screen-storyboard.png`.

The reader-only Flutter shell uses four primary destinations: Home, Stories,
Communities, and Profile. Messages are contained within Communities rather than
occupying a primary navigation destination. Mobile surfaces use solid cinematic
layers and purple accents without full-screen gradients. Home uses story data in
a layered, selectively blurred glass presentation. Guests can browse Home, the
story library, public member profiles, and complete published stories. Sign-in
is requested only when a reader initiates a protected action such as liking,
commenting, following, messaging, calling, or opening a private account area.

## Mobile application — 40 screens

Chapter invitations and private contact-discovery settings are implemented as
reader/profile subflows. Android/iOS contact permission is requested on demand;
web offers manual phone lookup. Matching requires verified phone ownership and
recipient opt-in. In-app invitations open the exact chapter. Production SMS
configuration and physical-device validation remain deployment work; see
[contact invitations](../architecture/contact-invitations.md).

### Authentication

1. [x] Splash
2. [x] Onboarding
3. [x] Sign Up
4. [x] Login
5. [x] Forgot Password — API, one-use web verification code, reset-link fallback, and development email delivery implemented; production provider and verified app links remain planned

### Story reading and discovery

Home Recent Stories and the Stories library share compact, two-column cards
with landscape covers and no horizontal card scrolling. Reader artwork fills a
separate header card; both the header and reading card have 16-pixel side insets
and an 8-pixel gap between them. Cards grow vertically for larger text settings.

6. [x] Home — compact featured story with a glass overlay, writer-profile row above the artwork, followed writers first, and recent published stories. Writer sheets provide follow controls and unopened stories first. Unopened indicators use account-separated local device history and clear when a readable story opens; history is not synced between devices. The row reflects writers and stories available in the current API feed and refreshes on pull-to-refresh.
7. [ ] Story Explore — genre and author filtering remain roadmap work
8. [ ] Story Search — server-backed title, author, and genre search remains roadmap work
9. [ ] Story Search Results — result filtering and empty/error states remain roadmap work
10. [x] Story Reader — complete published chapters loaded from Django in a book-like composition with story identity, chapter selector, live-reader presence, warm paper pages, drop-cap typography, swipe navigation, and the persistent reader navigation bar
11. [ ] Reading Progress — chapter position and resume remain roadmap work
12. [ ] Chapter List — in-reader chapter navigation remains roadmap work
13. [ ] Reading History
14. [ ] Saved Stories

### Legacy interactive scope

15. [x] Enter Movie — start and server-restored resume state
16. [x] Character Selection — available story roles only
17. [x] Character Customization — validated preset metadata; no generated likeness video
18. [x] Interactive Movie Player — authorized HLS or labeled development preview; fullscreen remains planned
19. [x] Decision Screen — server-authoritative choices and optional countdown
20. [x] Story Ending — recorded path, replay, and return navigation

### Web-only story writing

The Flutter application is reader-only. Items 21–28 remain numbered to preserve
the 40-screen product inventory, but authoring is intentionally available only
on the web application and must not be exposed through mobile navigation or
deep links.

21. [ ] Writing Dashboard — web only
22. [ ] Create Story — web only
23. [ ] Story Editor — web only
24. [ ] Add Chapter — web only
25. [ ] Save Chapter — web only
26. [ ] Publish Story — web only
27. [ ] Story Preview — web only
28. [ ] Revision History — web only

### Community

The Communities destination is publicly discoverable and uses a For You feed
with a featured published story, server-backed member search, a complete member
directory, follow actions, and authenticated conversation previews. Following
and private communication still require authentication.

29. [x] Member Profile — public information, authored stories, counts, follow action, and profile management
30. [x] Followers and Following — every member can follow and be followed; paginated lists include search and profile navigation
31. [x] Story Actions — like, follow, comment, message the author, and share from the published-story reader
32. [x] Notifications — recipient-isolated in-app list, unread badge, read actions, and preferences API
33. [x] Story Likes — retry-safe like and unlike with public totals

### Profile

34. [x] My Profile — authored stories and social counts
35. [x] Reader Communication — private two-member messages plus mutually followed same-chapter voice/video calls; media is peer-to-peer and requires configured TURN for reliable production connectivity
36. [ ] Edit Profile
37. [ ] Settings and Help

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
