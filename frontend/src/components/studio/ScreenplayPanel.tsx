"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ensureProjectTextStory,
  saveScript,
  StudioError,
} from "@/lib/studio/client";
import type {
  GenerationJob,
  StudioProject,
  StudioScript,
} from "@/lib/studio/types";
import { GenerationControl } from "./GenerationControl";

export function ScreenplayPanel({
  project,
  script,
  jobs,
  onScript,
  onJobs,
}: {
  project: StudioProject;
  script: StudioScript;
  jobs: GenerationJob[];
  onScript: (value: StudioScript) => void;
  onJobs: () => Promise<void>;
}) {
  const router = useRouter();
  const [content, setContent] = useState(script.content);
  const [saveState, setSaveState] = useState<
    "idle" | "saving" | "saved" | "failed"
  >("idle");
  const [error, setError] = useState("");
  const [storyState, setStoryState] = useState<"idle" | "creating">("idle");
  async function save(): Promise<StudioScript | null> {
    setSaveState("saving");
    setError("");
    try {
      const value = await saveScript(project.id, content);
      onScript(value);
      setSaveState("saved");
      return value;
    } catch (reason) {
      setSaveState("failed");
      setError(
        reason instanceof StudioError
          ? reason.message
          : "The screenplay could not be saved.",
      );
      return null;
    }
  }
  async function continueAsStory() {
    setStoryState("creating");
    setError("");
    const saved = await save();
    if (!saved) {
      setStoryState("idle");
      return;
    }
    try {
      const story = await ensureProjectTextStory(project.id);
      router.push(
        story.status === "published"
          ? `/stories/read/${story.id}`
          : `/stories/manage/${story.id}`,
      );
    } catch (reason) {
      setError(
        reason instanceof StudioError
          ? reason.message
          : "The free story draft could not be created.",
      );
      setStoryState("idle");
    }
  }
  const activeScriptJob = jobs.find(
    (job) =>
      job.generationType === "script" &&
      (job.status === "queued" || job.status === "processing"),
  );
  const prompt = `Create an editable screenplay proposal for this movie project.\n\nTitle: ${project.title}\nDescription: ${project.description}\nStory concept: ${project.storyConcept}\nLanguage: ${project.language}\nTarget duration: ${project.estimatedDurationMinutes} minutes\nVisual direction: ${project.visualStyle}`;
  return (
    <section className="studio-panel" aria-labelledby="screenplay-heading">
      <div className="studio-panel__heading">
        <div>
          <span className="eyebrow">STRUCTURE</span>
          <h2 id="screenplay-heading">Screenplay editor</h2>
          <p>
            AI output is a proposal. Review and save it before it becomes part
            of the project.
          </p>
        </div>
        <span className={`save-indicator save-indicator--${saveState}`}>
          {saveState === "idle" ? `Version ${script.version}` : saveState}
        </span>
      </div>
      <div className="studio-script-editor-grid">
        <label className="screenplay-editor">
          Screenplay
          <textarea
            aria-describedby="screenplay-help"
            rows={24}
            value={content}
            onChange={(event) => {
              setContent(event.target.value);
              setSaveState("idle");
            }}
            placeholder="INT. LOCATION — DAY\n\nDescribe action, dialogue, and narration…"
          />
        </label>
        <aside
          className="script-assistant"
          aria-label="Script writing guidance"
        >
          <strong>AI Script Assistant</strong>
          <span>Suggestions</span>
          <article>
            <b>Strengthen the opening</b>
            <p>
              Establish the character, setting, and dramatic question early.
            </p>
          </article>
          <article>
            <b>Add sensory details</b>
            <p>Use specific sound, color, movement, and atmosphere.</p>
          </article>
          <article>
            <b>Deepen motivation</b>
            <p>Make each decision reveal what the character wants.</p>
          </article>
        </aside>
      </div>
      <p id="screenplay-help" className="field-help">
        Saving creates a revision snapshot. It never deducts credits.
      </p>
      {error ? (
        <div className="form-error" role="alert">
          {error}
        </div>
      ) : null}
      <div className="studio-action-row">
        <button
          className="button button--primary"
          disabled={saveState === "saving"}
          onClick={() => void save()}
          type="button"
        >
          Save screenplay
        </button>
        {activeScriptJob ? (
          <span className="job-live">
            Screenplay job {activeScriptJob.status}…
          </span>
        ) : (
          <GenerationControl
            projectId={project.id}
            projectTitle={project.title}
            generationType="script"
            prompt={prompt}
            label="screenplay proposal"
            onStarted={() => void onJobs()}
            onContinueAsStory={() => void continueAsStory()}
            storyActionPending={storyState === "creating"}
          />
        )}
      </div>
      <details className="revision-history">
        <summary>
          {script.revisions.length} saved revision
          {script.revisions.length === 1 ? "" : "s"}
        </summary>
        {script.revisions.map((revision) => (
          <div key={revision.id}>
            <strong>Version {revision.revisionNumber}</strong>
            <span>{revision.changeSource.replaceAll("_", " ")}</span>
          </div>
        ))}
      </details>
    </section>
  );
}
