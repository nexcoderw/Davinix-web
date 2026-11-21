import type { TextChapter, TextStory } from "./types";

function text(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function chapter(value: unknown): TextChapter | null {
  if (!value || typeof value !== "object") return null;
  const item = value as Record<string, unknown>;
  const id = text(item.id);
  const title = text(item.title);
  if (!id || typeof item.position !== "number") return null;
  return {
    id,
    title,
    content: text(item.content),
    position: item.position,
    createdAt: text(item.created_at),
    updatedAt: text(item.updated_at),
  };
}

export function parseTextStory(value: unknown): TextStory | null {
  if (!value || typeof value !== "object") return null;
  const item = value as Record<string, unknown>;
  const id = text(item.id);
  const title = text(item.title);
  const status = item.status;
  if (
    !id ||
    !title ||
    (status !== "draft" && status !== "published" && status !== "archived")
  )
    return null;
  return {
    id,
    title,
    synopsis: text(item.synopsis),
    coverUrl:
      status === "published"
        ? text(item.cover_url)
        : text(item.cover_url)
          ? `/api/writing/stories/${id}/cover-file`
          : "",
    genreId: typeof item.genre_id === "string" ? item.genre_id : null,
    genreName: text(item.genre_name),
    ownerName: text(item.owner_name),
    ownerProfileId:
      typeof item.owner_profile_id === "string" ? item.owner_profile_id : null,
    ownerUserId:
      typeof item.owner_user_id === "string" ? item.owner_user_id : null,
    status,
    publishedAt:
      typeof item.published_at === "string" ? item.published_at : null,
    createdAt: text(item.created_at),
    updatedAt: text(item.updated_at),
    chapters: Array.isArray(item.chapters)
      ? item.chapters
          .map(chapter)
          .filter((item): item is TextChapter => item !== null)
          .sort((left, right) => left.position - right.position)
      : [],
  };
}

export function parseTextChapter(value: unknown): TextChapter | null {
  return chapter(value);
}
