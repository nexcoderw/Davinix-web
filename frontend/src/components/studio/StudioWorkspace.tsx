"use client";

import Link from "next/link";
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
import { GenerationJobsPanel } from "./GenerationJobsPanel";
import { ProjectOverviewPanel } from "./ProjectOverviewPanel";
import { ScreenplayPanel } from "./ScreenplayPanel";
import { StoryboardPanel } from "./StoryboardPanel";
import { WorldGuidePanel } from "./WorldGuidePanel";

type Tab =
  "overview" | "screenplay" | "world" | "storyboard" | "jobs" | "finish";
const tabs: Array<{ id: Tab; label: string }> = [
  { id: "overview", label: "Configuration" },
  { id: "screenplay", label: "Screenplay" },
  { id: "world", label: "Characters & world" },
  { id: "storyboard", label: "Storyboard" },
  { id: "jobs", label: "Generation" },
  { id: "finish", label: "Assembly & publish" },
];

export function StudioWorkspace({ projectId }: { projectId: string }) {
  const [active, setActive] = useState<Tab>("overview");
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

  if (loading)
    return (
      <div className="studio-status">Opening your private movie project…</div>
    );
  if (error || !project || !script)
    return (
      <div className="studio-status studio-status--error" role="alert">
        {error || "The project is unavailable."}
      </div>
    );

  return (
    <>
      <header className="studio-workspace-header">
        <div>
          <Link className="text-link" href="/studio">
            ← All projects
          </Link>
          <span className="eyebrow">{project.status.replaceAll("_", " ")}</span>
          <h1>{project.title}</h1>
          <p>
            {project.sourceStoryTitle
              ? `Adapted from “${project.sourceStoryTitle}”. The original remains unchanged.`
              : "Original movie concept"}
          </p>
        </div>
        <div className="studio-workspace-summary">
          <span>{scenes.length} scenes</span>
          <span>{characters.length} characters</span>
          <span>
            {jobs.filter((job) => job.status === "completed").length} completed
            jobs
          </span>
        </div>
      </header>
      <nav className="studio-tabs" aria-label="Movie project workflow">
        {tabs.map((tab, index) => (
          <button
            aria-current={active === tab.id ? "step" : undefined}
            className={active === tab.id ? "is-active" : ""}
            key={tab.id}
            onClick={() => setActive(tab.id)}
            type="button"
          >
            <span>{index + 1}</span>
            {tab.label}
          </button>
        ))}
      </nav>
      {active === "overview" ? (
        <ProjectOverviewPanel project={project} onProject={setProject} />
      ) : null}
      {active === "screenplay" ? (
        <ScreenplayPanel
          project={project}
          script={script}
          jobs={jobs}
          onScript={setScript}
          onJobs={reloadJobs}
        />
      ) : null}
      {active === "world" ? (
        <WorldGuidePanel
          projectId={project.id}
          characters={characters}
          scenes={scenes}
          onCharacters={setCharacters}
        />
      ) : null}
      {active === "storyboard" ? (
        <StoryboardPanel
          project={project}
          characters={characters}
          scenes={scenes}
          jobs={jobs}
          onScenes={setScenes}
          onJobs={reloadJobs}
        />
      ) : null}
      {active === "jobs" ? (
        <GenerationJobsPanel
          project={project}
          jobs={jobs}
          onJobs={reloadJobs}
          onUseProposal={(proposal) => {
            setScript({ ...script, content: proposal });
            setActive("screenplay");
          }}
        />
      ) : null}
      {active === "finish" ? (
        <AssemblyPanel
          project={project}
          scenes={scenes}
          exports={exports}
          publication={publication}
          onPublication={setPublication}
        />
      ) : null}
    </>
  );
}
