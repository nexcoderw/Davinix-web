# DANIVIX web contributor instructions

Read `docs/README.md` and every relevant document in `docs/standards/` before
changing web code. The root DANIVIX contributor instructions also apply.

Use React and strict TypeScript. Keep server data behind typed API modules and
never hardcode users, movies, prices, statistics, permissions, or other
business data in components. Django remains authoritative for authentication,
authorization, entitlements, credits, publishing, and moderation.

Preserve the cinematic dark identity. Use centralized CSS tokens and reusable
components. Glass surfaces must remain readable and performant; motion must be
purposeful and respect reduced-motion preferences. Meet WCAG 2.2 AA keyboard,
focus, contrast, semantics, and responsive-layout requirements.

Never commit secrets or production environment files. Run formatting, linting,
type checking, tests, and a production build before release.
