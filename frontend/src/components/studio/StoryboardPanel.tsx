"use client";

import { useState } from "react";
import { cinematicArtwork } from "@/components/catalog/cinematicArtwork";
import {
  createScene,
  deleteScene,
  reorderScenes,
  StudioError,
  updateScene,
} from "@/lib/studio/client";
import type {
  GenerationJob,
  StudioCharacter,
  StudioProject,
  StudioScene,
  StudioSceneInput,
} from "@/lib/studio/types";
import { GenerationControl } from "./GenerationControl";

function sceneInput(scene: StudioScene): StudioSceneInput {
  return {
    sceneNumber: scene.sceneNumber,
    title: scene.title,
    description: scene.description,
    scriptReference: scene.scriptReference,
    location: scene.location,
    timeOfDay: scene.timeOfDay,
    dialogue: scene.dialogue,
    cameraDirections: scene.cameraDirections,
    visualPrompt: scene.visualPrompt,
    durationTargetSeconds: scene.durationTargetSeconds,
    characterIds: scene.characterIds,
  };
}

function SceneCard({
  project,
  scene,
  characters,
  activeJob,
  canMoveUp,
  canMoveDown,
  onChange,
  onDelete,
  onMove,
  onJobs,
}: {
  project: StudioProject;
  scene: StudioScene;
  characters: StudioCharacter[];
  activeJob?: GenerationJob;
  canMoveUp: boolean;
  canMoveDown: boolean;
  onChange: (scene: StudioScene) => void;
  onDelete: () => void;
  onMove: (direction: -1 | 1) => void;
  onJobs: () => Promise<void>;
}) {
  const [value, setValue] = useState(scene);
  const [state, setState] = useState<"idle" | "saving" | "saved">("idle");
  const [error, setError] = useState("");
  const set = <K extends keyof StudioScene>(key: K, next: StudioScene[K]) =>
    setValue((current) => ({ ...current, [key]: next }));
  async function save() {
    setState("saving");
    setError("");
    try {
      const saved = await updateScene(project.id, value.id, sceneInput(value));
      setValue(saved);
      onChange(saved);
      setState("saved");
    } catch (reason) {
      setState("idle");
      setError(
        reason instanceof StudioError
          ? reason.message
          : "The scene could not be saved.",
      );
    }
  }
  async function remove() {
    if (!window.confirm(`Delete scene ${scene.sceneNumber}, “${scene.title}”?`))
      return;
    try {
      await deleteScene(project.id, scene.id);
      onDelete();
    } catch (reason) {
      setError(
        reason instanceof StudioError
          ? reason.message
          : "The scene could not be deleted.",
      );
    }
  }
  const prompt = `${value.visualPrompt}\n\nScene purpose: ${value.description}\nLocation: ${value.location}\nTime: ${value.timeOfDay}\nCamera direction: ${value.cameraDirections}\nTarget duration: ${value.durationTargetSeconds} seconds.`;
  return (
    <article className="scene-card">
      <header>
        <div>
          <span className="scene-number">SCENE {value.sceneNumber}</span>
          <h3>{value.title || "Untitled scene"}</h3>
        </div>
        <div className="scene-card__tools">
          <span className={`status-pill status-pill--${value.status}`}>
            {value.status}
          </span>
          <button
            aria-label="Move scene up"
            disabled={!canMoveUp}
            onClick={() => onMove(-1)}
            type="button"
          >
            ↑
          </button>
          <button
            aria-label="Move scene down"
            disabled={!canMoveDown}
            onClick={() => onMove(1)}
            type="button"
          >
            ↓
          </button>
        </div>
      </header>
      <div className="studio-form-grid">
        <label>
          Scene title
          <input
            value={value.title}
            onChange={(event) => set("title", event.target.value)}
          />
        </label>
        <label>
          Duration (seconds)
          <input
            min="1"
            type="number"
            value={value.durationTargetSeconds}
            onChange={(event) =>
              set("durationTargetSeconds", Number(event.target.value))
            }
          />
        </label>
        <label>
          Location
          <input
            value={value.location}
            onChange={(event) => set("location", event.target.value)}
          />
        </label>
        <label>
          Time of day
          <input
            value={value.timeOfDay}
            onChange={(event) => set("timeOfDay", event.target.value)}
          />
        </label>
      </div>
      <label>
        Story purpose / description
        <textarea
          rows={3}
          value={value.description}
          onChange={(event) => set("description", event.target.value)}
        />
      </label>
      <label>
        Dialogue and narration
        <textarea
          rows={4}
          value={value.dialogue}
          onChange={(event) => set("dialogue", event.target.value)}
        />
      </label>
      <label>
        Camera and continuity direction
        <textarea
          rows={3}
          value={value.cameraDirections}
          onChange={(event) => set("cameraDirections", event.target.value)}
        />
      </label>
      <label>
        Video prompt
        <textarea
          rows={4}
          value={value.visualPrompt}
          onChange={(event) => set("visualPrompt", event.target.value)}
        />
      </label>
      <fieldset className="character-checks">
        <legend>Characters in this scene</legend>
        {characters.map((character) => (
          <label key={character.id}>
            <input
              checked={value.characterIds.includes(character.id)}
              onChange={(event) =>
                set(
                  "characterIds",
                  event.target.checked
                    ? [...value.characterIds, character.id]
                    : value.characterIds.filter((id) => id !== character.id),
                )
              }
              type="checkbox"
            />
            {character.name}
          </label>
        ))}
      </fieldset>
      {value.selectedMediaStatus ? (
        <div className="asset-state">
          Selected private media: {value.selectedMediaStatus}
        </div>
      ) : (
        <div className="asset-state asset-state--empty">
          No generated video asset exists for this scene.
        </div>
      )}
      {error ? (
        <div className="form-error" role="alert">
          {error}
        </div>
      ) : null}
      <div className="studio-action-row">
        <button
          className="button button--secondary"
          disabled={state === "saving"}
          onClick={() => void save()}
          type="button"
        >
          {state === "saved" ? "Scene saved" : "Save scene"}
        </button>
        <button
          className="text-button text-button--danger"
          onClick={() => void remove()}
          type="button"
        >
          Delete
        </button>
      </div>
      {activeJob ? (
        <div className="job-live">
          Generation {activeJob.status}. Return later or monitor it in
          Generation.
        </div>
      ) : (
        <GenerationControl
          projectId={project.id}
          projectTitle={`${project.title} — ${value.title}`}
          generationType="scene_video"
          sceneId={value.id}
          prompt={prompt}
          label="scene video"
          onStarted={() => void onJobs()}
        />
      )}
    </article>
  );
}

export function StoryboardPanel({
  project,
  characters,
  scenes,
  jobs,
  onScenes,
  onJobs,
}: {
  project: StudioProject;
  characters: StudioCharacter[];
  scenes: StudioScene[];
  jobs: GenerationJob[];
  onScenes: (items: StudioScene[]) => void;
  onJobs: () => Promise<void>;
}) {
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");
  async function add() {
    setAdding(true);
    setError("");
    try {
      const scene = await createScene(project.id, {
        sceneNumber: scenes.length + 1,
        title: `Scene ${scenes.length + 1}`,
        description: "",
        scriptReference: "",
        location: "",
        timeOfDay: "",
        dialogue: "",
        cameraDirections: "",
        visualPrompt: "",
        durationTargetSeconds: 8,
        characterIds: [],
      });
      onScenes([...scenes, scene]);
    } catch (reason) {
      setError(
        reason instanceof StudioError
          ? reason.message
          : "The scene could not be added.",
      );
    } finally {
      setAdding(false);
    }
  }
  async function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= scenes.length) return;
    const reordered = [...scenes];
    [reordered[index], reordered[target]] = [
      reordered[target],
      reordered[index],
    ];
    try {
      onScenes(
        await reorderScenes(
          project.id,
          reordered.map((scene) => scene.id),
        ),
      );
    } catch (reason) {
      setError(
        reason instanceof StudioError
          ? reason.message
          : "The storyboard could not be reordered.",
      );
    }
  }
  return (
    <section className="studio-panel" aria-labelledby="storyboard-heading">
      <div className="studio-panel__heading">
        <div>
          <span className="eyebrow">SHOT PLAN</span>
          <h2 id="storyboard-heading">Storyboard and scene prompts</h2>
          <p>
            Scene prompts are separate from the source story and screenplay.
            Saving them is free.
          </p>
        </div>
        <button
          className="button button--primary"
          disabled={adding}
          onClick={() => void add()}
          type="button"
        >
          Add scene
        </button>
      </div>
      {error ? (
        <div className="form-error" role="alert">
          {error}
        </div>
      ) : null}
      {scenes.length ? (
        <div className="scene-editor-preview">
          <img src={cinematicArtwork(1)} alt="" />
          <div>
            {scenes.slice(0, 6).map((scene, index) => (
              <span key={scene.id}>
                <img src={cinematicArtwork(index, 1)} alt="" />
                {scene.sceneNumber}. {scene.title || "Untitled"}
              </span>
            ))}
          </div>
        </div>
      ) : null}
      <div className="storyboard-list">
        {scenes.map((scene, index) => (
          <SceneCard
            activeJob={jobs.find(
              (job) =>
                job.sceneId === scene.id &&
                (job.status === "queued" || job.status === "processing"),
            )}
            canMoveDown={index < scenes.length - 1}
            canMoveUp={index > 0}
            characters={characters}
            key={scene.id}
            onChange={(saved) =>
              onScenes(
                scenes.map((entry) => (entry.id === saved.id ? saved : entry)),
              )
            }
            onDelete={() =>
              onScenes(
                scenes
                  .filter((entry) => entry.id !== scene.id)
                  .map((entry, position) => ({
                    ...entry,
                    sceneNumber: position + 1,
                  })),
              )
            }
            onJobs={onJobs}
            onMove={(direction) => void move(index, direction)}
            project={project}
            scene={scene}
          />
        ))}
      </div>
      {!scenes.length ? (
        <div className="studio-empty">
          <h3>No storyboard scenes</h3>
          <p>
            Add scenes manually after reviewing your screenplay. Automatic
            extraction is not available without a configured provider.
          </p>
        </div>
      ) : null}
    </section>
  );
}
