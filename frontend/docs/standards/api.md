# Web API standard

Use the configured Django `/api/v1/` base URL through a single typed transport
layer. Components must not call `fetch` directly. Define request and response
types at the feature boundary and parse untrusted responses before use.

Never hardcode application records, prices, plan benefits, account roles,
statistics, movie metadata, creator profiles, notification counts, generation
progress, or permissions. Static interface labels and neutral placeholders are
allowed.

Preserve the documented error envelope and present safe, actionable messages.
Handle 401 centrally, distinguish 403 from 404, respect 429 retry guidance,
and attach idempotency keys to documented sensitive writes. Never expose
tokens, stack traces, provider keys, or raw internal error bodies.

Cancellation, timeouts, offline behavior, pagination, and request deduplication
must be explicit. Do not retry non-idempotent writes automatically.
