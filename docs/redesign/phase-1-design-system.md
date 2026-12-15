# Danivix web redesign — Phase 1 design system

## Architecture discovered

The web client is a Next.js App Router application with strict TypeScript.
Routes live in `frontend/src/app`, reusable UI lives in
`frontend/src/components`, and same-origin route handlers are the browser
boundary to Django. Global styles are imported by
`frontend/src/app/layout.tsx` from `src/styles`.

The existing application already had route-aware desktop/mobile navigation,
dark/light theme switching, cinematic artwork, glass panels, loading states,
and a large shared stylesheet. This phase preserves those contracts and does
not change authentication, API modules, route names, or backend code.

## Problems found

- The web font defaulted to Inter/system fonts while the mobile application
  uses Outfit.
- Light-theme colors did not match the mobile design tokens and several dark
  colors were too blue or low-contrast for shared controls.
- Button, form-control, and heading defaults were spread across feature rules,
  making focus and disabled states inconsistent.
- Responsive breakpoints existed but were not represented as design tokens.
- Glass surfaces used stronger blur/glow than necessary for readable content.

## Foundation implemented

`frontend/src/styles/tokens.css` now centralizes the mobile-aligned palette,
semantic foreground colors, spacing, radii, shadows, motion durations,
responsive breakpoints, readable-content width, and dark/light theme values.
Outfit regular, medium, semibold, and bold assets are registered locally from
the licensed mobile font assets.

`frontend/src/styles/global.css` adds shared semantic defaults for typography,
buttons, inputs, textareas, selects, focus rings, placeholder contrast, and
glass fallback behavior. Existing feature classes continue to work and inherit
the tokens rather than receiving new page-specific values.

## Responsive and accessibility rules

- Mobile starts at 320px; compact layout is handled at 600px and below.
- Tablet and desktop content remains constrained instead of stretching without
  limit.
- Interactive controls retain at least 48px height in shared defaults.
- Keyboard focus is visible for links, buttons, and form controls.
- Reduced-motion behavior remains governed by `motion.css`.
- Light and dark foreground/background combinations use the shared semantic
  colors rather than opacity-based text fading.

## Files modified

- `frontend/src/styles/tokens.css`
- `frontend/src/styles/global.css`
- `frontend/public/fonts/Outfit.ttf`
- `frontend/public/fonts/Outfit-Medium.ttf`
- `frontend/public/fonts/Outfit-SemiBold.ttf`
- `frontend/public/fonts/Outfit-Bold.ttf`
- `docs/redesign/phase-1-design-system.md`

## Validation

Run from `frontend`:

```bash
npm run format:check
npm run lint
npm run typecheck
npm test -- --run
npm run build
```

The final report records the observed result of each command. No deployment or
backend modification is part of this phase.

## Remaining limitations

Feature pages still contain some legacy visual selectors in the large shared
stylesheet, and the reading experience has its own intentional paper palette.
Those should be consolidated only while implementing the relevant Phase 2
feature work. Visual regression screenshots and browser-level keyboard tests
remain future work.

## Recommended Phase 2

Apply these tokens to the shared component inventory first: buttons, form
fields, cards, badges, dialogs, toasts, skeletons, empty/error states, and page
containers. Add focused component tests for keyboard behavior and light/dark
contrast before changing individual page layouts.
