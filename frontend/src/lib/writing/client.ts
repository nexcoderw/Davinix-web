import { browserCsrfToken } from "@/lib/auth/client";
import { parseTextChapter, parseTextStory } from "./parser";
import type {
  FieldErrors,
  StoryDraftInput,
  TextChapter,
  TextStory,
} from "./types";

export class WritingError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly fields: FieldErrors = {},
  ) {
    super(message);
    this.name = "WritingError";
  }
}

async function readFailure(response: Response): Promise<WritingError> {
  try {
    const body = (await response.json()) as {
      detail?: unknown;
      fields?: Record<string, unknown>;
    };
    const fields: FieldErrors = {};
    for (const [key, value] of Object.entries(body.fields ?? {})) {
      fields[key] = Array.isArray(value)
        ? value.map(String)
        : [typeof value === "string" ? value : "Invalid value."];
    }
    return new WritingError(
      typeof body.detail === "string"
        ? body.detail
        : "The story request failed.",
      response.status,
      fields,
    );
  } catch {
    return new WritingError(
      "The story request failed. Please try again.",
      response.status,
    );
  }
}

async function request(
  path: string,
  init: RequestInit = {},
): Promise<Response> {
  const method = init.method ?? "GET";
  const headers = new Headers(init.headers);
  if (method !== "GET") headers.set("x-csrf-token", await browserCsrfToken());
  const response = await fetch(path, {
    ...init,
    headers,
    credentials: "same-origin",
    cache: "no-store",
  });
  if (!response.ok) throw await readFailure(response);
  return response;
}

async function storyResponse(response: Response): Promise<TextStory> {
  const story = parseTextStory(await response.json());
  if (!story)
    throw new WritingError("The story service returned invalid data.", 502);
  return story;
}

export async function getOwnedTextStories(): Promise<TextStory[]> {
  const response = await request("/api/writing/stories");
  const value = (await response.json()) as unknown;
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

export async function createTextStory(
  input: StoryDraftInput,
  clientRequestId: string,
): Promise<TextStory> {
  return storyResponse(
    await request("/api/writing/stories", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...input, clientRequestId }),
    }),
  );
}

export async function getOwnedTextStory(storyId: string): Promise<TextStory> {
  return storyResponse(await request(`/api/writing/stories/${storyId}`));
}

export async function updateTextStory(
  storyId: string,
  input: StoryDraftInput,
  signal?: AbortSignal,
): Promise<TextStory> {
  return storyResponse(
    await request(`/api/writing/stories/${storyId}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(input),
      signal,
    }),
  );
}

export async function uploadTextStoryCover(
  storyId: string,
  file: File,
): Promise<TextStory> {
  const body = new FormData();
  body.set("file", file);
  return storyResponse(
    await request(`/api/writing/stories/${storyId}/cover`, {
      method: "POST",
      body,
    }),
  );
}

export async function addTextChapter(
  storyId: string,
  input: Pick<TextChapter, "title" | "content">,
): Promise<TextChapter> {
  const response = await request(`/api/writing/stories/${storyId}/chapters`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(input),
  });
  const result = parseTextChapter(await response.json());
  if (!result)
    throw new WritingError("The chapter service returned invalid data.", 502);
  return result;
}

export async function updateTextChapter(
  storyId: string,
  chapterId: string,
  input: Pick<TextChapter, "title" | "content">,
  signal?: AbortSignal,
): Promise<TextChapter> {
  const response = await request(
    `/api/writing/stories/${storyId}/chapters/${chapterId}`,
    {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(input),
      signal,
    },
  );
  const result = parseTextChapter(await response.json());
  if (!result)
    throw new WritingError("The chapter service returned invalid data.", 502);
  return result;
}

export async function deleteTextChapter(
  storyId: string,
  chapterId: string,
): Promise<void> {
  await request(`/api/writing/stories/${storyId}/chapters/${chapterId}`, {
    method: "DELETE",
  });
}

export async function reorderTextChapters(
  storyId: string,
  orderedIds: string[],
): Promise<void> {
  await request(`/api/writing/stories/${storyId}/chapters/reorder`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ orderedIds }),
  });
}

export async function publishTextStory(storyId: string): Promise<TextStory> {
  return storyResponse(
    await request(`/api/writing/stories/${storyId}/publish`, {
      method: "POST",
    }),
  );
}
