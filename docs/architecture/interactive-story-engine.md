# Interactive story engine

## Boundary

Django is authoritative for story state. Flutter may request an action but cannot name an arbitrary target scene. The initial engine connects pre-rendered HLS scenes through a validated directed acyclic graph. It does not generate video, insert a viewer's likeness or voice, or perform biometric processing.

## Graph

An `InteractiveStory` belongs to one interactive, published movie and carries an immutable version number for active-session restoration. It has exactly one configured start scene. A scene may expose one decision; each available choice points to a scene in the same story. Ending scenes have ending metadata and no outgoing decision.

Before publication, `validate_story_graph` checks the start scene, story ownership, decision completeness, timed defaults, target validity, reachability, unsupported cycles, endings, and ready HLS media. `preview` scenes are the sole exception to media readiness and must be labeled as development previews by every client.

## Session lifecycle

1. The viewer creates a setup session from a published story.
2. Django validates the selected available character and customization allowlist.
3. Start moves the session to the story's server-owned start scene.
4. Current-scene responses reveal only that scene, its active decision, and its available choices.
5. A choice submission locks the session row, verifies ownership/current decision/choice, records one `SessionChoice`, and moves to the target in one transaction.
6. The same decision and choice may be safely retried. A conflicting repeated choice is rejected.
7. An ending marks the session complete. Restart removes recorded choices and returns the same versioned session to its start scene while preserving character presets.

Sessions retain their `story_version`. Metadata can be restored after app or network interruption. If a story is unpublished, an existing session can be inspected for graceful UI recovery, but it cannot start, transition, or restart.

## Timed decisions

The scene-entry `updated_at` timestamp is the server deadline origin. When a timed submission arrives after the deadline, Django resolves the configured default choice. The Flutter countdown is presentation only and cannot override server time.

## Media authorization

Video scenes must reference ready HLS `MediaAsset` rows. Django reuses or creates a ten-minute user-owned `PlaybackSession` and returns only its opaque manifest route. The existing manifest endpoint rechecks ownership and expiry before redirecting to configured signed delivery. Development preview scenes return no playback URL.

## Development demo

`create_interactive_demo --creator-email <existing-user-email>` installs the original story **The Last Gate**. It contains two decisions and three endings using text-preview scenes, with no external footage or broken media URLs. The command is idempotent for movie/version 1.
