# Danivix web redesign — Phase 2 shared components

## Phase 1 foundation reused

The component library uses the centralized Outfit typography, light/dark color
tokens, spacing scale, radii, shadows, breakpoints, motion durations, and
focus-ring rules from `frontend/src/styles/tokens.css` and
`frontend/src/styles/global.css`. No route, API, authentication, or backend
behavior was changed.

## Components discovered

Before this phase the project had a cinematic `GlassPanel`, feature-specific
buttons and fields, catalog cards, loading/empty state components, navigation,
and platform-specific panels. The new primitives live under
`frontend/src/components/ui` so feature components can adopt them incrementally
without moving existing feature code.

## New shared components

- `Button`: primary, secondary, outline, ghost, and destructive variants;
  small/medium/large sizes; icon-only and full-width modes; disabled and
  loading states with `aria-busy`.
- `TextField`, `TextAreaField`, and `SelectField`: visible or visually hidden
  labels, hints, validation messages, `aria-invalid`, and `aria-describedby`.
- `Card`, `CardHeader`, `CardBody`, and `CardFooter`: standard and interactive
  surfaces using shared borders, radius, elevation, and hover treatment.
- `Spinner`, `Skeleton`, and `InlineAlert`: semantic loading and feedback
  primitives with safe user-facing messaging.
- `Badge`, `Divider`, and `Progress`: status, separation, and measurable
  progress primitives with semantic attributes.

## Accessibility and responsive behavior

Controls use native button/form semantics, preserve keyboard navigation, expose
visible focus rings, and provide screen-reader labels or descriptions. Loading
buttons are disabled while pending, validation errors are announced, alerts use
status/alert roles, and progress exposes its numeric value. Reduced-motion
preferences disable decorative movement and spinner animation. The primitives
use the same responsive tokens and remain usable at compact browser widths.

## Validation

From `frontend`:

```bash
npm run format:check
npm run lint
npm run typecheck
npm test -- --run
npm run build
```

The shared component tests cover loading/disabled buttons, form associations
and validation messages, and semantic card/status/alert/progress output.

## Remaining limitations

Existing feature pages still use legacy class-based buttons and fields. They
remain supported and can be migrated during page-focused phases without a
behavioral rewrite. Focus trapping for complex dialogs and a global toast
provider should be introduced with the first feature that needs them, rather
than adding an unused state container in this phase.

## Recommended Phase 3

Adopt these primitives in the primary shell and discovery/library surfaces,
then add a tested dialog/toast layer with focus restoration and route-level
visual regression fixtures.
