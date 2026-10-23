"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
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
import { StudioFlowSidebar } from "./StudioFlowSidebar";
import { studioStageHref, type WorkspaceStage } from "./studioRoutes";
import { WorldGuidePanel } from "./WorldGuidePanel";

export function StudioWorkspace({
  projectId,
  stage,
}: {
  projectId: string;
  stage: WorkspaceStage;
}) {
  const router = useRouter();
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
  const [partialLoadWarning, setPartialLoadWarning] = useState(false);

  const reloadJobs = useCallback(
    async () => setJobs(await listJobs(projectId)),
    [projectId],
  );

  useEffect(() => {
    let current = true;
    void Promise.all([getProject(projectId), getScript(projectId)])
      .then(async ([projectValue, scriptValue]) => {
        if (!current) return;
        setProject(projectValue);
        setScript(scriptValue);
        const supporting = await Promise.allSettled([
          listCharacters(projectId),
          listScenes(projectId),
          listJobs(projectId),
          listExports(projectId),
          getPublication(projectId),
        ]);
        if (!current) return;
        if (supporting[0].status === "fulfilled")
          setCharacters(supporting[0].value);
        if (supporting[1].status === "fulfilled")
          setScenes(supporting[1].value);
        if (supporting[2].status === "fulfilled") setJobs(supporting[2].value);
        if (supporting[3].status === "fulfilled")
          setExports(supporting[3].value);
        if (supporting[4].status === "fulfilled")
          setPublication(supporting[4].value);
        setPartialLoadWarning(
          supporting.some((result) => result.status === "rejected"),
        );
      })
      .catch((reason: unknown) => {
        if (!current) return;
        setError(
          reason instanceof StudioError && reason.status === 401
            ? "Your session expired. Sign in again to resume this project."
            : reason instanceof StudioError &&
                (reason.status === 403 || reason.status === 404)
              ? "This private movie project is not available to your account."
              : reason instanceof StudioError
                ? reason.message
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
        <p>{error || "The project is unavailable."}</p>
        <div className="button-row">
          <button
            className="button button--primary"
            onClick={() => window.location.reload()}
            type="button"
          >
            Try again
          </button>
          <Link className="button button--secondary" href="/studio">
            Back to projects
          </Link>
        </div>
      </div>
    );

  return (
    <main className="studio-flow-layout">
      <StudioFlowSidebar active={stage} projectId={project.id} />
      <div className="studio-flow-content">
        <header className="studio-flow-header">
          <div>
            <h1>{project.title}</h1>
            <span>
              {stage === "script"
                ? "Script Editor"
                : stage === "characters"
                  ? "Character Builder"
                  : stage === "scenes"
                    ? "Scene Editor"
                    : stage === "movie"
                      ? "Movie Editor"
                      : "Publish Movie"}
            </span>
          </div>
          <Link href="/studio">← Back to project</Link>
        </header>
        {partialLoadWarning ? (
          <div className="studio-partial-warning" role="status">
            Some supporting project data is temporarily unavailable. You can
            continue editing and refresh to retry.
          </div>
        ) : null}
        {stage === "script" ? (
          <ScreenplayPanel
            project={project}
            script={script}
            jobs={jobs}
            onScript={setScript}
            onJobs={reloadJobs}
          />
        ) : null}
        {stage === "characters" ? (
          <WorldGuidePanel
            projectId={project.id}
            characters={characters}
            scenes={scenes}
            onCharacters={setCharacters}
          />
        ) : null}
        {stage === "scenes" ? (
          <StoryboardPanel
            project={project}
            characters={characters}
            scenes={scenes}
            jobs={jobs}
            onScenes={setScenes}
            onJobs={reloadJobs}
          />
        ) : null}
        {stage === "movie" ? (
          <MovieEditorPanel
            project={project}
            scenes={scenes}
            jobs={jobs}
            onJobs={reloadJobs}
            onUseProposal={(proposal) => {
              setScript({ ...script, content: proposal });
              router.push(studioStageHref(project.id, "script"));
            }}
          />
        ) : null}
        {stage === "publish" ? (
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
