# Danivix web redesign — Phase 5 reading experience

## Existing reader architecture

Text stories use the existing server route
`/stories/read/[storyId]`, which loads `getPublicTextStory()` and renders the
client-side `StoryManuscript`. Interactive stories remain on
`/stories/[storyId]/read` and use `StoryReader` with the existing session
handlers. Reader presence and story engagement remain mounted inside the text
manuscript; no API contracts or story URLs changed.

## Reading layout and controls

The manuscript keeps its two-part identity/read canvas on large screens and
collapses to a focused stacked layout on smaller screens. The reading column
uses a bounded width and now exposes a compact toolbar with previous/next
chapter controls, current percentage-by-chapter progress, and a settings panel.
The existing select menu, horizontal chapter track, swipe/scroll behavior, and
keyboard shortcuts remain available.

## Typography and themes

Reader settings apply immediately to the current canvas and persist in
`localStorage` under `danivix-reader-preferences`:

- Small, medium, or large text
- Compact, comfortable, or relaxed line spacing
- Book serif or Outfit typeface
- Narrow, comfortable, or wide reading column
- Left or justified alignment
- Light, dark, or sepia reading theme

Reader themes are scoped to the book canvas and remain independent from the
global application theme. Existing reading-paper tokens are reused, with dark
and sepia values added through reader-scoped CSS variables.

## Chapter continuity and progress

The current chapter is restored and stored per story using
`danivix-reader-chapter:<storyId>`. Progress is intentionally best-effort and
local because the documented web API does not expose a text-story chapter
position endpoint. Storage failures never block reading. Chapter ordering is
the server-provided order, and previous/next controls are disabled at the
available boundaries.

## Bookmarks and engagement

The existing like, comment, follow, share, reader-presence, and conversation
features remain unchanged. No chapter-position bookmark endpoint is documented
for text stories, so no unsupported bookmark API or fabricated saved-position
feature was added.

## Accessibility and responsiveness

Controls use native buttons, selects, radios, and fieldsets with accessible
labels. The settings panel is keyboard reachable, chapter progress is visible,
focus styles come from the shared design system, and reduced-motion behavior is
honored by the existing reader track and new control transitions. The layout
avoids horizontal overflow outside the intentional chapter track and adapts
toolbar/settings controls for mobile widths.

## Validation and limitations

Final validation ran formatting, lint, strict type checking, the full Vitest
suite, the manuscript reader tests, production build, and Git diff checks. No
browser/device validation was claimed because no browser runner is configured.

The remaining limitation is server-side reading-position synchronization and
chapter bookmarks; those require documented backend contracts before they can
be added safely.

## Recommended Phase 6

Use the existing engagement and community APIs to refine reader conversation,
author context, comments, and notifications around completed reading sessions,
without coupling those improvements to unsupported progress or bookmark APIs.
