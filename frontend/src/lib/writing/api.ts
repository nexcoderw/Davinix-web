import { CatalogError, isStableId } from "@/lib/catalog/api";
import { parseTextStory } from "./parser";
import type { TextStory } from "./types";

function apiUrl(path: string): string {
  const base = process.env.DJANGO_API_BASE_URL;
  if (!base) throw new CatalogError("service");
  return `${base.replace(/\/$/u, "")}/${path.replace(/^\//u, "")}`;
}

function storyList(value: unknown): TextStory[] {
  const items = Array.isArray(value)
    ? value
    : value &&
        typeof value === "object" &&
        Array.isArray((value as { results?: unknown }).results)
      ? (value as { results: unknown[] }).results
      : [];
  return items
    .map(parseTextStory)
    .filter((story): story is TextStory => story !== null);
}

export async function getPublicTextStories(
  fetcher: typeof fetch = fetch,
): Promise<TextStory[]> {
  let response: Response;
  try {
    response = await fetcher(apiUrl("stories/"), {
      headers: { accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(8_000),
    });
  } catch (error) {
    if (error instanceof CatalogError) throw error;
    throw new CatalogError("offline");
  }
  if (!response.ok) throw new CatalogError("service");
  return storyList(await response.json());
}

export async function getPublicTextStory(
  storyId: string,
  fetcher: typeof fetch = fetch,
): Promise<TextStory> {
  if (!isStableId(storyId)) throw new CatalogError("notFound");
  let response: Response;
  try {
    response = await fetcher(apiUrl(`stories/${storyId}/`), {
      headers: { accept: "application/json" },
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(8_000),
    });
  } catch (error) {
    if (error instanceof CatalogError) throw error;
    throw new CatalogError("offline");
  }
  if (response.status === 404) throw new CatalogError("notFound");
  if (!response.ok) throw new CatalogError("service");
  const story = parseTextStory(await response.json());
  if (!story) throw new CatalogError("service");
  return story;
}
