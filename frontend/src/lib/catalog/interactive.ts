import type {
  InteractiveSession,
  StoryChoice,
  StoryDecision,
  StoryScene,
} from "./types";

function text(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function choice(value: unknown): StoryChoice | null {
  if (!value || typeof value !== "object") return null;
  const item = value as Record<string, unknown>;
  const id = text(item.id);
  const label = text(item.text);
  return id && label
    ? {
        id,
        text: label,
        ordering: typeof item.ordering === "number" ? item.ordering : 0,
      }
    : null;
}

function decision(value: unknown): StoryDecision | null {
  if (!value || typeof value !== "object") return null;
  const item = value as Record<string, unknown>;
  const id = text(item.id);
  if (!id) return null;
  return {
    id,
    prompt: text(item.prompt),
    timeLimitSeconds:
      typeof item.time_limit_seconds === "number"
        ? item.time_limit_seconds
        : null,
    choices: Array.isArray(item.choices)
      ? item.choices
          .map(choice)
          .filter((entry): entry is StoryChoice => entry !== null)
      : [],
  };
}

function scene(value: unknown): StoryScene | null {
  if (!value || typeof value !== "object") return null;
  const item = value as Record<string, unknown>;
  const id = text(item.id);
  if (!id) return null;
  return {
    id,
    title: text(item.title),
    description: text(item.description),
    sceneType: text(item.scene_type),
    isEnding: item.is_ending === true,
    endingTitle: text(item.ending_title),
    endingDescription: text(item.ending_description),
    decision: decision(item.decision),
    playbackUrl: text(item.playback_url),
    previewMode: item.preview_mode === true,
  };
}

export function parseInteractiveSession(
  value: unknown,
): InteractiveSession | null {
  if (!value || typeof value !== "object") return null;
  const item = value as Record<string, unknown>;
  const id = text(item.id);
  const storyId = text(item.story_id);
  const status = item.status;
  if (
    !id ||
    !storyId ||
    (status !== "setup" && status !== "active" && status !== "completed")
  )
    return null;
  return { id, storyId, status, currentScene: scene(item.current_scene) };
}

export function localPlaybackUrl(value: string): string {
  const match = value.match(
    /\/playback\/sessions\/([0-9a-f-]+)\/manifest\/?$/iu,
  );
  return match ? `/api/playback/sessions/${match[1]}/manifest` : "";
}
