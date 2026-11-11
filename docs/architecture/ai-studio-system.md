# AI Studio system

The AI Studio is a creator-only, owner-scoped workflow from private project to moderated catalog submission. `CreatorProject` owns its script, revisions, characters, ordered scenes, private media references, generation jobs, exports, and publication submissions. Creator APIs always resolve resources through the authenticated owner; moderator decisions use a separate role-gated endpoint.

Script saves create an immutable snapshot before replacing current content. AI work uses a provider adapter and durable job state. Requests require explicit confirmation and an owner-scoped idempotency key. Concurrent and per-project quotas are enforced before enqueueing work. Provider output retains provenance and mock output is labeled.

Cost-bearing generation is disabled by default because the credit reservation/refund workflow does not exist yet. The mock adapter is for deterministic development only and creates no media. With no approved provider, the API returns an honest unavailable response. Provider secrets belong in environment configuration and must never be returned to clients.

Media records store private object keys, never file blobs, and serializers do not expose those keys. Upload authorization, signed preview delivery, malware scanning, retention, FFmpeg assembly, and production object storage remain release gates. Until verified export infrastructure exists, the export task records a failure instead of fabricating a completed movie.

Publication requires a completed export, rights declaration, AI disclosure, content warnings, and age rating. Submission creates a private catalog movie in review status. It never publishes automatically: only moderators or administrators may record a review decision, and publication remains a separate controlled operation.

## Web Movie Studio workflow

The authenticated web Studio uses the existing creator-only project domain. A
project may reference an owned `TextStory` without modifying it. Both private
drafts and published stories are eligible when the requesting creator owns the
story; public visibility is not used as an ownership substitute. Project
creation accepts an owner-scoped request UUID so browser retries return the
same project.

Creators can persist supported project configuration, revisioned screenplay
text, character guides, ordered scene plans, and generation prompts. Character
reference images and automatic screenplay/character/scene extraction remain
unavailable unless a future provider implements those capabilities.

Before generation, `estimate/` returns the configured credit schedule, wallet
balances, provider identity, operational limits, and whether generation is
currently available. Estimation never reserves credits. Submission requires a
separate `confirmed: true` request and idempotency key; Django recalculates the
cost, validates limits, and atomically reserves credits before queuing work.
Failed and cancelled jobs release their reservation. A failed job retry is a
new explicitly confirmed operation with its own idempotency key.

When the estimate exceeds the available balance, the web Studio links directly
to the authoritative credit packages in Billing. A creator may instead save the
current screenplay and continue without payment as a text story. The
owner-scoped `POST studio/projects/{project_id}/text-story/` operation creates
one draft with the screenplay as its first chapter and links it to the project;
retries return that same story. This operation never creates an AI job, reserves
credits, generates media, or publishes automatically. The creator reviews and
publishes the draft through the normal text-story workflow.

The only implemented AI adapter is `mock-development`. It is deterministic,
costs zero credits, is visibly labeled as simulated, and creates neither media
nor an export. The default provider is `unavailable`, and paid generation is
disabled by default. There is no verified real AI output in the system.

Generation jobs can be listed after the creator returns to a project. Transient
provider errors retry with bounded backoff and become a persisted failed state
after exhaustion. A completed job without a verified media asset does not mark
a scene as generated. Existing completed scene assets are not deleted when a
different scene fails.

Assembly remains unavailable. Export history exposes its true status, and the
existing task records a configuration failure rather than fabricating a final
movie. Publication submission remains disabled in the web interface until a
verified completed export exists.

## Phase 5 creator API additions

- `GET/PATCH studio/projects/{project_id}/` reads or updates configuration.
- `PATCH studio/projects/{project_id}/characters/{character_id}/` updates a character guide.
- `POST studio/projects/{project_id}/scenes/reorder/` atomically replaces scene order.
- `GET studio/projects/{project_id}/estimate/` returns a non-billable server estimate.
- `GET studio/projects/{project_id}/generate/` lists durable project jobs.
- `POST studio/projects/{project_id}/text-story/` creates or returns the linked free story draft.
- `POST studio/generation-jobs/{job_id}/retry/` retries an eligible failed job after confirmation.
- `GET studio/projects/{project_id}/exports/` lists honest assembly results.
