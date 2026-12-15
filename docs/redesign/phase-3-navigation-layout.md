# Danivix web redesign — Phase 3 navigation and application layout

## Existing architecture

The site routes share `frontend/src/app/(site)/layout.tsx`. Previously that
layout rendered a top header, page content, footer, and a mobile bottom
navigation. The header already provided the Danivix brand, theme toggle,
notifications link, account state, and desktop route links. Search existed as a
typed client-side router control but was not mounted in the header.

## Application shell

`SiteShell` now owns the shared site frame. It renders a desktop sidebar, the
top header, the content region, footer, incoming-call monitor, and the mobile
navigation drawer. The existing route group remains unchanged, so public/auth
pages outside `(site)` keep their separate layouts.

## Navigation groups and real routes

- Main: Home `/`, Discover `/explore` (also marks `/search` active).
- Reading: My library `/library`, Reading history `/watch-history`, Saved
  stories `/my-list`.
- Community: Community `/community` (also covers creator pages), Messages
  `/messages`.
- Account: Notifications `/notifications`, Profile `/account`, Write `/studio`
  (including story-management routes).

Protected/account groups are rendered only after the existing session endpoint
has resolved to an authenticated user. No new destination or permission rule
was introduced.

## Sidebar behavior

`SiteSidebar` supports expanded and compact desktop modes, active-route
indication, grouped navigation, keyboard focus, and compact-mode titles for
tooltips. It uses the existing Icon component and centralized tokens.

## Header and responsive navigation

`SiteHeader` now mounts the existing real search form, retains theme,
notifications, and account actions, and exposes a mobile menu button. On tablet
and mobile widths the desktop sidebar is removed from the flow and
`MobileNavigationDrawer` provides an overlay drawer. The drawer supports a
scrim close action, Escape dismissal, focus placement on open, focus restoration
on close, and body-scroll locking. The prior mobile bottom navigation is no
longer mounted by the site layout; the standalone component remains available
for existing tests and future reuse.

## Authentication and indicators

`SiteShell` performs one session lookup and passes the resulting user to the
header/sidebar. Profile-update events refresh the shell state. The existing
notification and account links remain real routes; unread counts are not
invented because the current shell has no typed unread-count endpoint wired to
it. Messaging remains available at `/messages` without fabricated badges.

## Accessibility and performance

Navigation uses semantic `aside`, `nav`, `header`, links, and dialog landmarks.
Active pages expose `aria-current`, compact links expose titles, and the drawer
uses `aria-modal`, Escape handling, and focus restoration. CSS honors reduced
motion and uses lightweight transforms and colors. No new dependency or global
state library was added.

## Validation and limitations

The final report records formatting, lint, type checking, tests, build, and diff
results. Browser/device screenshots were not claimed because no browser test
runner was configured for this repository. A future phase can add route-level
visual fixtures and a tested account dropdown when its interaction contract is
defined.

## Recommended Phase 4

Apply the shell consistently to discovery and story-library surfaces, then add
route-aware breadcrumbs/context titles and typed notification/message counts
when the backend contracts are available.
