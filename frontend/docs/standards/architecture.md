# Web architecture standard

Use React with strict TypeScript and Vite. Organize source by feature, with
shared application composition in `src/app`, reusable visual primitives in
`src/components`, transport and configuration in `src/lib`, and centralized
styles in `src/styles`.

Components render data and interactions; they do not own server business
rules. Feature API modules translate Django resources into typed domain
models. Keep authentication, authorization, entitlement, pricing, credit,
moderation, and publishing decisions on the server.

Prefer server state from documented endpoints. Every asynchronous view must
provide loading, empty, success, offline, and recoverable-error states. Never
substitute demo records when an API response is empty or unavailable.

Environment-specific values use validated `VITE_` variables. No secret may be
placed in a browser environment variable, source file, bundle, or log.
