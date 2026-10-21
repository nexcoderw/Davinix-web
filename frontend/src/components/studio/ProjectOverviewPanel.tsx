"use client";

import { useState } from "react";
import { StudioError, updateProject } from "@/lib/studio/client";
import type { StudioProject, StudioProjectInput } from "@/lib/studio/types";

export function ProjectOverviewPanel({
  project,
  onProject,
}: {
  project: StudioProject;
  onProject: (value: StudioProject) => void;
}) {
  const [input, setInput] = useState<StudioProjectInput>({
    sourceStoryId: project.sourceStoryId,
    title: project.title,
    description: project.description,
    storyConcept: project.storyConcept,
    genreId: project.genreId,
    language: project.language,
    intendedAudience: project.intendedAudience,
    estimatedDurationMinutes: project.estimatedDurationMinutes,
    visualStyle: project.visualStyle,
    targetFormat: project.targetFormat,
  });
  const [state, setState] = useState<"idle" | "saving" | "saved" | "failed">(
    "idle",
  );
  const [error, setError] = useState("");
  const set = <K extends keyof StudioProjectInput>(
    key: K,
    value: StudioProjectInput[K],
  ) => setInput((current) => ({ ...current, [key]: value }));
  async function save() {
    setState("saving");
    setError("");
    try {
      const value = await updateProject(project.id, input);
      onProject(value);
      setState("saved");
    } catch (reason) {
      setState("failed");
      setError(
        reason instanceof StudioError
          ? reason.message
          : "The configuration could not be saved.",
      );
    }
  }
  return (
    <section className="studio-panel" aria-labelledby="configuration-heading">
      <div className="studio-panel__heading">
        <div>
          <span className="eyebrow">PROJECT PLAN</span>
          <h2 id="configuration-heading">Movie configuration</h2>
          <p>Planning settings are free to edit and never start generation.</p>
        </div>
        <span className={`save-indicator save-indicator--${state}`}>
          {state === "idle" ? "Ready" : state}
        </span>
      </div>
      <div className="studio-form-grid">
        <label>
          Movie title
          <input
            value={input.title}
            onChange={(event) => set("title", event.target.value)}
          />
        </label>
        <label>
          Language
          <input
            value={input.language}
            onChange={(event) => set("language", event.target.value)}
          />
        </label>
        <label>
          Target duration
          <input
            min="1"
            type="number"
            value={input.estimatedDurationMinutes}
            onChange={(event) =>
              set("estimatedDurationMinutes", Number(event.target.value))
            }
          />
        </label>
        <label>
          Aspect ratio / format
          <input
            value={input.targetFormat}
            onChange={(event) => set("targetFormat", event.target.value)}
          />
        </label>
      </div>
      <label>
        Description
        <textarea
          rows={3}
          value={input.description}
          onChange={(event) => set("description", event.target.value)}
        />
      </label>
      <label>
        Visual direction
        <input
          value={input.visualStyle}
          onChange={(event) => set("visualStyle", event.target.value)}
        />
      </label>
      <label>
        Intended audience
        <input
          value={input.intendedAudience}
          onChange={(event) => set("intendedAudience", event.target.value)}
        />
      </label>
      <label>
        Story concept
        <textarea
          rows={6}
          value={input.storyConcept}
          onChange={(event) => set("storyConcept", event.target.value)}
        />
      </label>
      {error ? (
        <div className="form-error" role="alert">
          {error}
        </div>
      ) : null}
      <button
        className="button button--primary"
        disabled={state === "saving"}
        onClick={() => void save()}
        type="button"
      >
        Save configuration
      </button>
    </section>
  );
}
