export type ProjectStatus =
  | "draft"
  | "in_progress"
  | "review_ready"
  | "submitted"
  | "changes_requested"
  | "approved"
  | "published"
  | "rejected"
  | "archived"
  | "failed";

export interface StudioProject {
  id: string;
  clientRequestId: string | null;
  sourceStoryId: string | null;
  sourceStoryTitle: string;
  sourceStoryStatus: string;
  title: string;
  description: string;
  storyConcept: string;
  genreId: string;
  genreName: string;
  language: string;
  intendedAudience: string;
  estimatedDurationMinutes: number;
  visualStyle: string;
  targetFormat: string;
  status: ProjectStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ScriptRevision {
  id: string;
  revisionNumber: number;
  changeSource: string;
  provenance: Record<string, unknown>;
  createdAt: string;
}

export interface StudioScript {
  id: string;
  content: string;
  version: number;
  updatedAt: string;
  revisions: ScriptRevision[];
}

export interface StudioCharacter {
  id: string;
  name: string;
  role: string;
  ageRange: string;
  personality: string;
  biography: string;
  relationships: string;
  imageStatus: string | null;
  likenessConsentConfirmed: boolean;
  createdAt: string;
  updatedAt: string;
}

export type SceneStatus =
  "draft" | "ready" | "generating" | "generated" | "failed";

export interface StudioScene {
  id: string;
  sceneNumber: number;
  title: string;
  description: string;
  scriptReference: string;
  location: string;
  timeOfDay: string;
  dialogue: string;
  cameraDirections: string;
  visualPrompt: string;
  durationTargetSeconds: number;
  status: SceneStatus;
  characterIds: string[];
  selectedMediaStatus: string | null;
  createdAt: string;
  updatedAt: string;
}

export type GenerationType = "script" | "character_image" | "scene_video";
export type JobStatus =
  "draft" | "queued" | "processing" | "completed" | "failed" | "cancelled";

export interface GenerationJob {
  id: string;
  projectId: string;
  sceneId: string | null;
  generationType: GenerationType;
  status: JobStatus;
  providerIdentifier: string;
  providerOutput: { notice?: string; proposal?: string } | null;
  creditCost: number;
  failureReason: string;
  isMock: boolean;
  createdAt: string;
  completedAt: string | null;
}

export interface GenerationEstimate {
  generationType: GenerationType;
  sceneId: string | null;
  creditCost: number;
  availableCredits: number;
  reservedCredits: number;
  providerIdentifier: string;
  isMock: boolean;
  generationAvailable: boolean;
  pricingSource: string;
  notice: string;
  limits: {
    maxSceneDurationSeconds: number;
    maxActiveJobs: number;
    maxProjectJobs: number;
  };
}

export interface MovieExport {
  id: string;
  projectId: string;
  status: "queued" | "processing" | "completed" | "failed" | "cancelled";
  failureReason: string;
  startedAt: string | null;
  completedAt: string | null;
}

export interface PublicationSubmission {
  id: string;
  projectId: string;
  movieId: string;
  reviewStatus: string;
  reviewNotes: string;
  submittedAt: string;
  reviewedAt: string | null;
  updatedAt: string;
}

export interface StudioProjectInput {
  clientRequestId?: string;
  sourceStoryId: string | null;
  title: string;
  description: string;
  storyConcept: string;
  genreId: string;
  language: string;
  intendedAudience: string;
  estimatedDurationMinutes: number;
  visualStyle: string;
  targetFormat: string;
}

export interface StudioSceneInput {
  sceneNumber: number;
  title: string;
  description: string;
  scriptReference: string;
  location: string;
  timeOfDay: string;
  dialogue: string;
  cameraDirections: string;
  visualPrompt: string;
  durationTargetSeconds: number;
  characterIds: string[];
}
