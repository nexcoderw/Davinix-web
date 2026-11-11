# Text story system

The text-story domain is intentionally separate from interactive movie graphs
and AI Studio projects. It allows any authenticated user to write and publish
original prose without creating generation jobs, reservations, ledger entries,
payments, media exports, or catalog movies.

`TextStory` owns editorial metadata and ordered `TextChapter` records. Metadata
includes a short description, full synopsis, genre, language, age rating,
characters, world, themes, story type, and content warnings. Stories begin as
owner-only drafts. Draft creation uses an owner-scoped client request UUID so a
retried create request returns the existing draft instead of creating a
duplicate. Chapter order is unique within a story and replacement ordering is
validated and committed atomically.

All management endpoints resolve through the authenticated owner. A missing or
foreign draft returns `404`, preventing private-story enumeration. Public list
and detail endpoints filter exclusively to published stories. Publication
requires a non-empty title and synopsis plus at least one chapter whose title
and content are non-empty.

Publication is a direct, free text operation. Creator-published stories remain
immutable through owner endpoints. Administrators with the content capability
can publish, unpublish, archive, and delete stories through dedicated endpoints.
Every administrative transition requires a reason and creates an immutable
audit event. Published metadata must be returned to draft before editing, which
prevents the public representation from changing unexpectedly.

AI Studio also offers text publishing as a no-payment alternative to video
generation. Its owner-scoped conversion endpoint saves one linked draft and
copies the current screenplay into the first chapter. Conversion is atomic and
retry-safe, consumes no credits, creates no generation job or media, and does
not bypass the story editor or publication validation.

The legacy optional `cover_url` remains readable for existing records, but the
Phase 2 admin editor never accepts image URLs. Cover, banner, and thumbnail slots
are present and explicitly disabled until the media phase extends the existing
private object-storage asset model for managed images. Phase 2 does not create a
parallel image model or claim that external URLs are uploads.

## API

- `GET/POST /api/v1/me/stories/` lists owned stories or idempotently creates a draft.
- `GET/PATCH /api/v1/me/stories/{id}/` reads or edits an owned draft.
- `GET/POST /api/v1/me/stories/{id}/chapters/` lists or appends chapters.
- `GET/PATCH/DELETE /api/v1/me/stories/{id}/chapters/{chapter_id}/` manages one chapter.
- `POST /api/v1/me/stories/{id}/chapters/reorder/` atomically replaces chapter order.
- `POST /api/v1/me/stories/{id}/publish/` validates and publishes a draft.
- `POST /api/v1/studio/projects/{project_id}/text-story/` creates or returns a
  free draft linked to an owned Studio project.
- `GET /api/v1/stories/` lists published text stories.
- `GET /api/v1/stories/{id}/` returns one published story with ordered chapters.
- `GET/POST /api/v1/admin/stories/` searches, filters, paginates, or creates
  stories for authorized content administrators.
- `GET/PATCH/DELETE /api/v1/admin/stories/{id}/` retrieves, edits, or deletes a
  story. Deletion requires an audited reason.
- `POST /api/v1/admin/stories/{id}/{publish|unpublish|archive}/` performs an
  audited editorial transition.
- `GET /api/v1/admin/stories/options/` returns authoritative genres and editorial
  choices, including the current managed-image capability state.

## Known limitations

There is no collaborative editing, revision history, managed image upload,
scheduled publication, or direct post-publication editing contract. Episode
authoring continues through the existing chapter workflow; the Phase 2 admin
surface reports and previews those records but does not duplicate an episode
editor. Django remains authoritative and confirms every saved state.
