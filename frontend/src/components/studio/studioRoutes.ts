export type WorkspaceStage =
  "script" | "characters" | "scenes" | "movie" | "publish";

export const STUDIO_STAGE_SLUGS: Record<WorkspaceStage, string> = {
  script: "script-editor",
  characters: "character-builder",
  scenes: "scene-editor",
  movie: "movie-editor",
  publish: "publish-movie",
};

export function studioStageFromSlug(value: string): WorkspaceStage | null {
  const entry = Object.entries(STUDIO_STAGE_SLUGS).find(
    ([, slug]) => slug === value,
  );
  return entry ? (entry[0] as WorkspaceStage) : null;
}

export function studioStageHref(
  projectId: string,
  stage: WorkspaceStage,
): string {
  return `/studio/projects/${projectId}/${STUDIO_STAGE_SLUGS[stage]}`;
}
