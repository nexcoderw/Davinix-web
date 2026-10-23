"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  getProject,
  getPublication,
  getScript,
  listCharacters,
  listExports,
  listJobs,
  listScenes,
  StudioError,
} from "@/lib/studio/client";
import type {
  GenerationJob,
  MovieExport,
  PublicationSubmission,
  StudioCharacter,
  StudioProject,
  StudioScene,
  StudioScript,
} from "@/lib/studio/types";
import { AssemblyPanel } from "./AssemblyPanel";
import { MovieEditorPanel } from "./MovieEditorPanel";
import { ScreenplayPanel } from "./ScreenplayPanel";
import { StoryboardPanel } from "./StoryboardPanel";
import { StudioFlowSidebar, type StudioStage } from "./StudioFlowSidebar";
import { WorldGuidePanel } from "./WorldGuidePanel";

type WorkspaceStage = Exclude<StudioStage, "new">;
const stages: WorkspaceStage[] = [
  "script",
  "characters",
  "scenes",
  "movie",
  "publish",
];

function validStage(value: string | null): WorkspaceStage {
  return stages.includes(value as WorkspaceStage)
    ? (value as WorkspaceStage)
    : "script";
}

export function StudioWorkspace({ projectId }: { projectId: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const requestedStage = validStage(searchParams.get("stage"));
  const [active, setActive] = useState<WorkspaceStage>(requestedStage);
  const [project, setProject] = useState<StudioProject | null>(null);
  const [script, setScript] = useState<StudioScript | null>(null);
  const [characters, setCharacters] = useState<StudioCharacter[]>([]);
  const [scenes, setScenes] = useState<StudioScene[]>([]);
  const [jobs, setJobs] = useState<GenerationJob[]>([]);
  const [exports, setExports] = useState<MovieExport[]>([]);
  const [publication, setPublication] = useState<PublicationSubmission | null>(
    null,
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const reloadJobs = useCallback(
    async () => setJobs(await listJobs(projectId)),
    [projectId],
  );

  useEffect(() => setActive(requestedStage), [requestedStage]);

  useEffect(() => {
    let current = true;
    void Promise.all([
      getProject(projectId),
      getScript(projectId),
      listCharacters(projectId),
      listScenes(projectId),
      listJobs(projectId),
      listExports(projectId),
      getPublication(projectId),
    ])
      .then(
        ([
          projectValue,
          scriptValue,
          characterItems,
          sceneItems,
          jobItems,
          exportItems,
          publicationValue,
        ]) => {
          if (!current) return;
          setProject(projectValue);
          setScript(scriptValue);
          setCharacters(characterItems);
          setScenes(sceneItems);
          setJobs(jobItems);
          setExports(exportItems);
          setPublication(publicationValue);
        },
      )
      .catch((reason: unknown) => {
        if (!current) return;
        setError(
          reason instanceof StudioError && reason.status === 401
            ? "Your session expired. Sign in again to resume this project."
            : reason instanceof StudioError &&
                (reason.status === 403 || reason.status === 404)
              ? "This private movie project is not available to your account."
              : "The movie project could not be loaded.",
        );
      })
      .finally(() => current && setLoading(false));
    return () => {
      current = false;
    };
  }, [projectId]);

  useEffect(() => {
    if (
      !jobs.some(
        (job) => job.status === "queued" || job.status === "processing",
      )
    )
      return;
    const timer = window.setInterval(() => void reloadJobs(), 5_000);
    return () => window.clearInterval(timer);
  }, [jobs, reloadJobs]);

  function select(stage: WorkspaceStage) {
    setActive(stage);
    const next = new URLSearchParams(searchParams.toString());
    next.set("stage", stage);
    router.replace(`${pathname}?${next}`);
  }

  if (loading)
    return (
      <div className="studio-status studio-flow-status">
        Opening your private movie project…
      </div>
    );
  if (error || !project || !script)
    return (
      <div
        className="studio-status studio-status--error studio-flow-status"
        role="alert"
      >
        {error || "The project is unavailable."}
      </div>
    );

  return (
    <main className="studio-flow-layout">
      <StudioFlowSidebar
        active={active}
        projectId={project.id}
        onSelect={select}
      />
      <div className="studio-flow-content">
        <header className="studio-flow-header">
          <div>
            <h1>{project.title}</h1>
            <span>
              {active === "script"
                ? "Script Editor"
                : active === "characters"
                  ? "Character Builder"
                  : active === "scenes"
                    ? "Scene Editor"
                    : active === "movie"
                      ? "Movie Editor"
                      : "Publish Movie"}
            </span>
          </div>
          <Link href="/studio">← Back to project</Link>
        </header>
        {active === "script" ? (
          <ScreenplayPanel
            project={project}
            script={script}
            jobs={jobs}
            onScript={setScript}
            onJobs={reloadJobs}
          />
        ) : null}
        {active === "characters" ? (
          <WorldGuidePanel
            projectId={project.id}
            characters={characters}
            scenes={scenes}
            onCharacters={setCharacters}
          />
        ) : null}
        {active === "scenes" ? (
          <StoryboardPanel
            project={project}
            characters={characters}
            scenes={scenes}
            jobs={jobs}
            onScenes={setScenes}
            onJobs={reloadJobs}
          />
        ) : null}
        {active === "movie" ? (
          <MovieEditorPanel
            project={project}
            scenes={scenes}
            jobs={jobs}
            onJobs={reloadJobs}
            onUseProposal={(proposal) => {
              setScript({ ...script, content: proposal });
              select("script");
            }}
          />
        ) : null}
        {active === "publish" ? (
          <AssemblyPanel
            project={project}
            scenes={scenes}
            exports={exports}
            publication={publication}
            onPublication={setPublication}
          />
        ) : null}
      </div>
    </main>
  );
}
