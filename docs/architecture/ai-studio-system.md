# Legacy AI Studio system

AI Studio is retired as a creation surface. DANIVIX supports free text-story
writing and publication instead of AI video generation. Web and Flutter clients
must route creation to the stories domain and must not expose generation,
estimation, retry, export, movie-publication, or credit-purchase controls.

Existing `CreatorProject`, script, character, scene, media, generation-job,
export, and publication rows remain authoritative historical records. They are
not deleted because audit, settlement, moderation, and migration history must be
preserved. Owner-scoped reads and cancellation of already-active work may remain
available for operational recovery.

New generation submissions, estimates, and failed-job retries return HTTP 410
with the stable `writing_only` code, regardless of provider or billing
configuration. No environment flag may reactivate those client-facing
operations without a new product decision and architecture review.

An owner may convert a legacy Studio screenplay into one linked private
`TextStory` through `POST studio/projects/{project_id}/text-story/`. Conversion
is atomic and retry-safe, creates no generation job or media, reserves no
credits, and does not publish automatically. The writer completes and publishes
the result through the standard text-story workflow.

Legacy provider adapters and credit-settlement services are retained only to
interpret historical records and safely close existing work. They are not part
of the active product roadmap.
