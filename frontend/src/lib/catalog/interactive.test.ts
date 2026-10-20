import { describe, expect, it } from "vitest";
import { localPlaybackUrl, parseInteractiveSession } from "./interactive";

describe("interactive story response parsing", () => {
  it("parses only the current server-authoritative scene and choices", () => {
    const session = parseInteractiveSession({
      id: "session-id",
      story_id: "story-id",
      status: "active",
      current_scene: {
        id: "scene-id",
        title: "At the gate",
        description: "A guard blocks your path.",
        scene_type: "decision",
        is_ending: false,
        preview_mode: true,
        playback_url: null,
        decision: {
          id: "decision-id",
          prompt: "What do you do?",
          time_limit_seconds: 10,
          choices: [{ id: "choice-id", text: "Wait", ordering: 1 }],
        },
      },
    });
    expect(session?.currentScene?.decision?.choices).toEqual([
      { id: "choice-id", text: "Wait", ordering: 1 },
    ]);
    expect(session?.currentScene?.previewMode).toBe(true);
  });

  it("maps only backend playback-session URLs to the same-origin proxy", () => {
    const id = "123e4567-e89b-42d3-a456-426614174000";
    expect(localPlaybackUrl(`/api/v1/playback/sessions/${id}/manifest/`)).toBe(
      `/api/playback/sessions/${id}/manifest`,
    );
    expect(localPlaybackUrl("https://untrusted.test/video.m3u8")).toBe("");
  });
});
