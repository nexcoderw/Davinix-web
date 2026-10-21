import type {
  GenerationEstimate,
  GenerationJob,
  MovieExport,
  PublicationSubmission,
  ScriptRevision,
  StudioCharacter,
  StudioProject,
  StudioScene,
  StudioScript,
} from "./types";

type Json = Record<string, unknown>;

function object(value: unknown): Json | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Json)
    : null;
}

function text(value: unknown): string | null {
  return typeof value === "string" ? value : null;
}

function number(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function nullableText(value: unknown): string | null | undefined {
  return value === null ? null : (text(value) ?? undefined);
}

export function parseStudioProject(value: unknown): StudioProject | null {
  const item = object(value);
  if (!item) return null;
  const id = text(item.id);
  const title = text(item.title);
  const description = text(item.description);
  const genreId = text(item.genre);
  const duration = number(item.estimated_duration_minutes);
  if (
    !id ||
    title === null ||
    description === null ||
    !genreId ||
    duration === null
  )
    return null;
  return {
    id,
    clientRequestId: nullableText(item.client_request_id) ?? null,
    sourceStoryId: nullableText(item.source_story) ?? null,
    sourceStoryTitle: text(item.source_story_title) ?? "",
    sourceStoryStatus: text(item.source_story_status) ?? "",
    title,
    description,
    storyConcept: text(item.story_concept) ?? "",
    genreId,
    genreName: text(item.genre_name) ?? "",
    language: text(item.language) ?? "",
    intendedAudience: text(item.intended_audience) ?? "",
    estimatedDurationMinutes: duration,
    visualStyle: text(item.visual_style) ?? "",
    targetFormat: text(item.target_format) ?? "",
    status: (text(item.status) ?? "draft") as StudioProject["status"],
    createdAt: text(item.created_at) ?? "",
    updatedAt: text(item.updated_at) ?? "",
  };
}

function parseRevision(value: unknown): ScriptRevision | null {
  const item = object(value);
  if (!item || !text(item.id) || number(item.revision_number) === null)
    return null;
  return {
    id: text(item.id)!,
    revisionNumber: number(item.revision_number)!,
    changeSource: text(item.change_source) ?? "",
    provenance: object(item.provenance) ?? {},
    createdAt: text(item.created_at) ?? "",
  };
}

export function parseStudioScript(value: unknown): StudioScript | null {
  const item = object(value);
  if (
    !item ||
    !text(item.id) ||
    text(item.content) === null ||
    number(item.version) === null
  )
    return null;
  return {
    id: text(item.id)!,
    content: text(item.content)!,
    version: number(item.version)!,
    updatedAt: text(item.updated_at) ?? "",
    revisions: Array.isArray(item.revisions)
      ? item.revisions
          .map(parseRevision)
          .filter((entry): entry is ScriptRevision => Boolean(entry))
      : [],
  };
}

export function parseStudioCharacter(value: unknown): StudioCharacter | null {
  const item = object(value);
  if (
    !item ||
    !text(item.id) ||
    text(item.name) === null ||
    text(item.role) === null
  )
    return null;
  return {
    id: text(item.id)!,
    name: text(item.name)!,
    role: text(item.role)!,
    ageRange: text(item.age_range) ?? "",
    personality: text(item.personality) ?? "",
    biography: text(item.biography) ?? "",
    relationships: text(item.relationships) ?? "",
    imageStatus: nullableText(item.image_status) ?? null,
    likenessConsentConfirmed: item.likeness_consent_confirmed === true,
    createdAt: text(item.created_at) ?? "",
    updatedAt: text(item.updated_at) ?? "",
  };
}

export function parseStudioScene(value: unknown): StudioScene | null {
  const item = object(value);
  if (!item || !text(item.id) || number(item.scene_number) === null)
    return null;
  return {
    id: text(item.id)!,
    sceneNumber: number(item.scene_number)!,
    title: text(item.title) ?? "",
    description: text(item.description) ?? "",
    scriptReference: text(item.script_reference) ?? "",
    location: text(item.location) ?? "",
    timeOfDay: text(item.time_of_day) ?? "",
    dialogue: text(item.dialogue) ?? "",
    cameraDirections: text(item.camera_directions) ?? "",
    visualPrompt: text(item.visual_prompt) ?? "",
    durationTargetSeconds: number(item.duration_target_seconds) ?? 0,
    status: (text(item.status) ?? "draft") as StudioScene["status"],
    characterIds: Array.isArray(item.characters)
      ? item.characters.map(String)
      : [],
    selectedMediaStatus: nullableText(item.selected_media_status) ?? null,
    createdAt: text(item.created_at) ?? "",
    updatedAt: text(item.updated_at) ?? "",
  };
}

export function parseGenerationJob(value: unknown): GenerationJob | null {
  const item = object(value);
  if (
    !item ||
    !text(item.id) ||
    !text(item.project_id) ||
    !text(item.generation_type)
  )
    return null;
  const output = object(item.provider_output);
  return {
    id: text(item.id)!,
    projectId: text(item.project_id)!,
    sceneId: nullableText(item.scene_id) ?? null,
    generationType: text(
      item.generation_type,
    )! as GenerationJob["generationType"],
    status: (text(item.status) ?? "draft") as GenerationJob["status"],
    providerIdentifier: text(item.provider_identifier) ?? "",
    providerOutput: output
      ? {
          notice: text(output.notice) ?? undefined,
          proposal: text(output.proposal) ?? undefined,
        }
      : null,
    creditCost: number(item.credit_cost) ?? 0,
    failureReason: text(item.failure_reason) ?? "",
    isMock: item.is_mock === true,
    createdAt: text(item.created_at) ?? "",
    completedAt: nullableText(item.completed_at) ?? null,
  };
}

export function parseGenerationEstimate(
  value: unknown,
): GenerationEstimate | null {
  const item = object(value);
  const limits = object(item?.limits);
  if (!item || !limits || !text(item.generation_type)) return null;
  return {
    generationType: text(
      item.generation_type,
    )! as GenerationEstimate["generationType"],
    sceneId: nullableText(item.scene_id) ?? null,
    creditCost: number(item.credit_cost) ?? 0,
    availableCredits: number(item.available_credits) ?? 0,
    reservedCredits: number(item.reserved_credits) ?? 0,
    providerIdentifier: text(item.provider_identifier) ?? "unavailable",
    isMock: item.is_mock === true,
    generationAvailable: item.generation_available === true,
    pricingSource: text(item.pricing_source) ?? "",
    notice: text(item.notice) ?? "",
    limits: {
      maxSceneDurationSeconds: number(limits.max_scene_duration_seconds) ?? 0,
      maxActiveJobs: number(limits.max_active_jobs) ?? 0,
      maxProjectJobs: number(limits.max_project_jobs) ?? 0,
    },
  };
}

export function parseMovieExport(value: unknown): MovieExport | null {
  const item = object(value);
  if (!item || !text(item.id) || !text(item.project_id)) return null;
  return {
    id: text(item.id)!,
    projectId: text(item.project_id)!,
    status: (text(item.status) ?? "failed") as MovieExport["status"],
    failureReason: text(item.failure_reason) ?? "",
    startedAt: nullableText(item.started_at) ?? null,
    completedAt: nullableText(item.completed_at) ?? null,
  };
}

export function parsePublication(value: unknown): PublicationSubmission | null {
  const item = object(value);
  if (!item || !text(item.id) || !text(item.project_id) || !text(item.movie_id))
    return null;
  return {
    id: text(item.id)!,
    projectId: text(item.project_id)!,
    movieId: text(item.movie_id)!,
    reviewStatus: text(item.review_status) ?? "",
    reviewNotes: text(item.review_notes) ?? "",
    submittedAt: text(item.submitted_at) ?? "",
    reviewedAt: nullableText(item.reviewed_at) ?? null,
    updatedAt: text(item.updated_at) ?? "",
  };
}

export function parseList<T>(
  value: unknown,
  parser: (entry: unknown) => T | null,
): T[] | null {
  if (!Array.isArray(value)) return null;
  const parsed = value.map(parser);
  return parsed.every(Boolean) ? (parsed as T[]) : null;
}
