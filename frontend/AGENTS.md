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

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
