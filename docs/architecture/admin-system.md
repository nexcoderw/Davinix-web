# Administration system of Danivix

Phase 8 adds a Django-authoritative administrative API, responsive Flutter Web console, and a Phase 1 Next.js dashboard foundation. Access is denied by default. Platform administrators and superusers have full access; moderators are limited to moderation; Django groups provide Content Administrator, Creator Support, Finance Administrator, Analytics Viewer, and Super Administrator capabilities. The Next.js shell performs a Django-authorized access handshake before rendering protected dashboard content, while every data endpoint independently enforces its capability.

Administrative mutations require explicit reasons and create immutable audit events. The vertical slice covers account restriction/restoration, creator verification, publication review, moderation decisions, payout approval/rejection, validated settings, aggregates, and verified database health. Existing catalog, Studio, community, and billing records are reused.

The Next.js UI exposes the operations overview with user, text-story,
publication-state, episode, and recent audit metrics. Phase 2 replaces the
Stories placeholder with a responsive story library, structured create/edit
forms, editorial preview, search, filters, pagination, and audited publication,
archive, and deletion controls. Django's content capability protects every story
read and mutation independently of the shell access check. Published stories
must be unpublished before metadata editing.

The remaining sidebar destinations are explicit foundation empty states and do
not claim CRUD support. Flutter Web exposes overview, moderation, audit, and
system-health screens. Remaining specialized tables use the API or Django Admin
until dedicated management views are completed.
