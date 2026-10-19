# Web design standard

The web client preserves DANIVIX's premium cinematic dark identity and uses
the platform storyboard as its visual source of truth. Purple is an accent,
not a background for every element. Posters and story imagery remain the
primary visual focus.

## Tokens

All colors, spacing, radii, shadows, typography, glass properties, breakpoints,
and motion values must come from shared tokens. Feature components must not
introduce unexplained hex colors, arbitrary shadows, or private spacing scales.

Use the established palette: near-black cinematic backgrounds, dark violet
surfaces, `#8B5CF6` primary, `#C5A3FF` lavender, `#F5F3FF` text, and
`#B9B4CA` secondary text. Body text must meet WCAG 2.2 AA contrast.

## Glass surfaces

Glass is reserved for navigation, overlays, focused panels, and controls that
sit above rich imagery. It is not a default treatment for every container.

- Use a translucent dark fill, subtle lavender border, restrained highlight,
  and 16–24 px backdrop blur.
- Always provide an opaque fallback when backdrop filtering is unsupported.
- Never place body text directly over detailed imagery without a dark scrim.
- Keep nested glass to one level; stacked blur layers reduce readability and
  rendering performance.
- On low-power or compact devices, reduce blur and decorative glow before
  reducing contrast.

## Layout and responsiveness

Design mobile-first from 320 px. At 600 px, allow navigation rail or expanded
cards. At 1024 px, introduce multi-column content. At 1440 px, constrain text
and content widths rather than stretching layouts indefinitely.

Interactive targets are at least 44×44 CSS pixels. Support zoom to 200%, text
reflow, keyboard navigation, visible focus, logical heading structure, and
screen-reader names. Hover may enhance an interaction but must never be its
only signal.

## Imagery and state

Use API-provided poster, backdrop, avatar, and thumbnail URLs. Missing media
uses a neutral branded placeholder, never another person's photo or fictional
record. Every view must deliberately render loading, empty, error, offline,
and success states without layout shift.
