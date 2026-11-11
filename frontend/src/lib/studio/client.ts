import { browserCsrfToken } from "@/lib/auth/client";
import { parseTextStory } from "@/lib/writing/parser";
import type { TextStory } from "@/lib/writing/types";
import {
  parseGenerationEstimate,
  parseGenerationJob,
  parseList,
  parseMovieExport,
  parsePublication,
  parseStudioCharacter,
  parseStudioProject,
  parseStudioScene,
  parseStudioScript,
} from "./parser";
import type {
  GenerationEstimate,
  GenerationJob,
  GenerationType,
  MovieExport,
  PublicationSubmission,
  StudioCharacter,
  StudioProject,
  StudioProjectInput,
  StudioScene,
  StudioSceneInput,
  StudioScript,
} from "./types";

export class StudioError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly fields: Record<string, string[]> = {},
  ) {
    super(message);
    this.name = "StudioError";
  }
}

async function failure(response: Response): Promise<StudioError> {
  try {
    const body = (await response.json()) as {
      detail?: unknown;
      fields?: Record<string, unknown>;
    };
    const fields: Record<string, string[]> = {};
    for (const [key, value] of Object.entries(body.fields ?? {}))
      fields[key] = Array.isArray(value) ? value.map(String) : [String(value)];
    return new StudioError(
      typeof body.detail === "string"
        ? body.detail
        : "The Studio request failed.",
      response.status,
      fields,
    );
  } catch {
    return new StudioError(
      "The Studio request failed. Please try again.",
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
  const response = await fetch(`/api/studio/${path}`, {
    ...init,
    headers,
    credentials: "same-origin",
    cache: "no-store",
  });
  if (!response.ok) throw await failure(response);
  return response;
}

async function parsed<T>(
  response: Response,
  parser: (value: unknown) => T | null,
): Promise<T> {
  const result = parser(await response.json());
  if (!result) throw new StudioError("The Studio returned invalid data.", 502);
  return result;
}

const json = (body: unknown): RequestInit => ({
  headers: { "content-type": "application/json" },
  body: JSON.stringify(body),
});

export async function listSourceStories(): Promise<TextStory[]> {
  return parsed(await request("sources"), (value) =>
    parseList(value, parseTextStory),
  );
}

export async function listProjects(): Promise<StudioProject[]> {
  return parsed(await request("projects"), (value) =>
    parseList(value, parseStudioProject),
  );
}

export async function createProject(
  input: StudioProjectInput,
): Promise<StudioProject> {
  return parsed(
    await request("projects", { method: "POST", ...json(input) }),
    parseStudioProject,
  );
}

export async function getProject(id: string): Promise<StudioProject> {
  return parsed(await request(`projects/${id}`), parseStudioProject);
}

export async function updateProject(
  id: string,
  input: StudioProjectInput,
): Promise<StudioProject> {
  return parsed(
    await request(`projects/${id}`, { method: "PATCH", ...json(input) }),
    parseStudioProject,
  );
}

export async function getScript(projectId: string): Promise<StudioScript> {
  return parsed(
    await request(`projects/${projectId}/script`),
    parseStudioScript,
  );
}

export async function saveScript(
  projectId: string,
  content: string,
): Promise<StudioScript> {
  return parsed(
    await request(`projects/${projectId}/script`, {
      method: "PUT",
      ...json({ content }),
    }),
    parseStudioScript,
  );
}

export async function ensureProjectTextStory(
  projectId: string,
): Promise<TextStory> {
  return parsed(
    await request(`projects/${projectId}/text-story`, {
      method: "POST",
      ...json({}),
    }),
    parseTextStory,
  );
}

export async function listCharacters(
  projectId: string,
): Promise<StudioCharacter[]> {
  return parsed(await request(`projects/${projectId}/characters`), (value) =>
    parseList(value, parseStudioCharacter),
  );
}

export async function createCharacter(
  projectId: string,
  input: Omit<
    StudioCharacter,
    "id" | "imageStatus" | "createdAt" | "updatedAt"
  >,
): Promise<StudioCharacter> {
  return parsed(
    await request(`projects/${projectId}/characters`, {
      method: "POST",
      ...json(input),
    }),
    parseStudioCharacter,
  );
}

export async function updateCharacter(
  projectId: string,
  characterId: string,
  input: StudioCharacter,
): Promise<StudioCharacter> {
  return parsed(
    await request(`projects/${projectId}/characters/${characterId}`, {
      method: "PATCH",
      ...json(input),
    }),
    parseStudioCharacter,
  );
}

export async function listScenes(projectId: string): Promise<StudioScene[]> {
  return parsed(await request(`projects/${projectId}/scenes`), (value) =>
    parseList(value, parseStudioScene),
  );
}

export async function createScene(
  projectId: string,
  input: StudioSceneInput,
): Promise<StudioScene> {
  return parsed(
    await request(`projects/${projectId}/scenes`, {
      method: "POST",
      ...json(input),
    }),
    parseStudioScene,
  );
}

export async function updateScene(
  projectId: string,
  sceneId: string,
  input: StudioSceneInput,
): Promise<StudioScene> {
  return parsed(
    await request(`projects/${projectId}/scenes/${sceneId}`, {
      method: "PATCH",
      ...json(input),
    }),
    parseStudioScene,
  );
}

export async function deleteScene(
  projectId: string,
  sceneId: string,
): Promise<void> {
  await request(`projects/${projectId}/scenes/${sceneId}`, {
    method: "DELETE",
  });
}

export async function reorderScenes(
  projectId: string,
  orderedIds: string[],
): Promise<StudioScene[]> {
  return parsed(
    await request(`projects/${projectId}/scenes/reorder`, {
      method: "POST",
      ...json({ orderedIds }),
    }),
    (value) => parseList(value, parseStudioScene),
  );
}

export async function estimateGeneration(
  projectId: string,
  generationType: GenerationType,
  sceneId?: string,
): Promise<GenerationEstimate> {
  const query = new URLSearchParams({ generationType });
  if (sceneId) query.set("sceneId", sceneId);
  return parsed(
    await request(`projects/${projectId}/estimate?${query}`),
    parseGenerationEstimate,
  );
}

export async function listJobs(projectId: string): Promise<GenerationJob[]> {
  return parsed(await request(`projects/${projectId}/generate`), (value) =>
    parseList(value, parseGenerationJob),
  );
}

export async function startGeneration(input: {
  projectId: string;
  generationType: GenerationType;
  sceneId?: string;
  prompt: string;
  idempotencyKey: string;
}): Promise<GenerationJob> {
  return parsed(
    await request(`projects/${input.projectId}/generate`, {
      method: "POST",
      ...json({ ...input, confirmed: true }),
    }),
    parseGenerationJob,
  );
}

export async function retryGeneration(
  jobId: string,
  idempotencyKey: string,
): Promise<GenerationJob> {
  return parsed(
    await request(`generation-jobs/${jobId}/retry`, {
      method: "POST",
      ...json({ idempotencyKey, confirmed: true }),
    }),
    parseGenerationJob,
  );
}

export async function cancelGeneration(jobId: string): Promise<GenerationJob> {
  return parsed(
    await request(`generation-jobs/${jobId}/cancel`, { method: "POST" }),
    parseGenerationJob,
  );
}

export async function listExports(projectId: string): Promise<MovieExport[]> {
  return parsed(await request(`projects/${projectId}/exports`), (value) =>
    parseList(value, parseMovieExport),
  );
}

export async function getPublication(
  projectId: string,
): Promise<PublicationSubmission | null> {
  const response = await request(`projects/${projectId}/publication`);
  const value = (await response.json()) as unknown;
  if (value === null) return null;
  const result = parsePublication(value);
  if (!result)
    throw new StudioError(
      "The publication service returned invalid data.",
      502,
    );
  return result;
}

export async function submitPublication(
  projectId: string,
  input: {
    ageRating: string;
    rightsDeclaration: boolean;
    aiDisclosure: string;
    contentWarnings: string;
  },
): Promise<PublicationSubmission> {
  return parsed(
    await request(`projects/${projectId}/publication`, {
      method: "POST",
      ...json(input),
    }),
    parsePublication,
  );
}
