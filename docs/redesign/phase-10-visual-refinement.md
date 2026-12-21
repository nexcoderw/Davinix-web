# Danivix web — Phase 10 visual refinement

## Problems addressed

The final visual pass found oversized internal page headings, a dark-only story
creation field background, insufficiently explicit message foreground colors,
and a notification surface that lacked compact filtering. These were caused by
landing-page typography leaking into platform surfaces, a hardcoded field color,
and inherited text colors on message content rather than semantic surface pairs.

## Implemented

- Platform page titles now use a compact 28–30px hierarchy instead of hero-scale
  typography. Existing reader typography remains independent for long-form
  reading.
- Story creation selects and synopsis fields use the semantic surface token in
  both themes.
- Sent and received message bubbles explicitly set contrasting foregrounds;
  composer text uses the active surface/text tokens.
- Notifications now provide compact All/Unread filters, relative timestamps with
  accessible full timestamps, unread empty states, and a denser action toolbar.
- Existing notification API calls, read state persistence, destinations,
  messaging delivery, story data, and authoring workflows are unchanged.

The targeted correction pass also removed the original discovery-card gradient
declaration, changed the actual `/stories/new` split layout to a compact writing
workspace, reduced notification row padding, removed repeated notification
type/title markup, and kept the composer/message timeline in the existing
anchored grid.

## Browser verification

The in-app browser was unavailable. Starting Next locally was also blocked by
the sandbox with `listen EPERM 0.0.0.0:3000`, so computed-style inspection and
new screenshots at 390px, 768px, 1280px, and 1440px could not be completed.

## Validation

Prettier, ESLint, TypeScript, the existing Vitest suite, production build, and
Git diff checks are required for this phase. No backend or production
configuration was modified.
