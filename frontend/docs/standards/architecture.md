# Web architecture standard

Use Next.js App Router with React and strict TypeScript. Organize routes and
application composition in `src/app`, reusable visual primitives in
`src/components`, server-only transport and session code in `src/lib`, and
centralized styles in `src/styles`.

Components render data and interactions; they do not own server business
rules. Feature API modules translate Django resources into typed domain
models. Keep authentication, authorization, entitlement, pricing, credit,
moderation, and publishing decisions on the server.

Prefer server state from documented endpoints. Every asynchronous view must
provide loading, empty, success, offline, and recoverable-error states. Never
substitute demo records when an API response is empty or unavailable.

Backend addresses and credentials use validated server-only variables. No
secret or internal API address may use a `NEXT_PUBLIC_` variable or appear in a
browser bundle or log. Browser code calls same-origin Route Handlers; those
handlers are the narrow boundary to Django.
