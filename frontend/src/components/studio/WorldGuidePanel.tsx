"use client";

import { useMemo, useState } from "react";
import { cinematicArtwork } from "@/components/catalog/cinematicArtwork";
import {
  createCharacter,
  StudioError,
  updateCharacter,
} from "@/lib/studio/client";
import type { StudioCharacter, StudioScene } from "@/lib/studio/types";

function CharacterCard({
  projectId,
  character,
  onSaved,
}: {
  projectId: string;
  character: StudioCharacter;
  onSaved: (value: StudioCharacter) => void;
}) {
  const [value, setValue] = useState(character);
  const [state, setState] = useState<"idle" | "saving" | "saved">("idle");
  const [error, setError] = useState("");
  const set = (key: keyof StudioCharacter, next: string | boolean) =>
    setValue((current) => ({ ...current, [key]: next }));
  async function save() {
    setState("saving");
    setError("");
    try {
      const result = await updateCharacter(projectId, value.id, value);
      setValue(result);
      onSaved(result);
      setState("saved");
    } catch (reason) {
      setState("idle");
      setError(
        reason instanceof StudioError
          ? reason.message
          : "The character could not be saved.",
      );
    }
  }
  return (
    <article className="character-card">
      <div className="character-card__heading">
        <div>
          <span className="eyebrow">CHARACTER GUIDE</span>
          <h3>{value.name || "Unnamed character"}</h3>
        </div>
        <span className={`save-indicator save-indicator--${state}`}>
          {state === "idle" ? "Editable" : state}
        </span>
      </div>
      <div className="studio-form-grid">
        <label>
          Name
          <input
            value={value.name}
            onChange={(event) => set("name", event.target.value)}
          />
        </label>
        <label>
          Role
          <input
            value={value.role}
            onChange={(event) => set("role", event.target.value)}
          />
        </label>
        <label>
          Age range
          <input
            value={value.ageRange}
            onChange={(event) => set("ageRange", event.target.value)}
          />
        </label>
        <label>
          Personality
          <input
            value={value.personality}
            onChange={(event) => set("personality", event.target.value)}
          />
        </label>
      </div>
      <label>
        Biography
        <textarea
          rows={3}
          value={value.biography}
          onChange={(event) => set("biography", event.target.value)}
        />
      </label>
      <label>
        Relationships and continuity notes
        <textarea
          rows={3}
          value={value.relationships}
          onChange={(event) => set("relationships", event.target.value)}
        />
      </label>
      <label className="check-field">
        <input
          checked={value.likenessConsentConfirmed}
          onChange={(event) =>
            set("likenessConsentConfirmed", event.target.checked)
          }
          type="checkbox"
        />
        Likeness consent is recorded where this character represents a real
        person.
      </label>
      {value.imageStatus ? (
        <p>Reference image status: {value.imageStatus}</p>
      ) : (
        <p className="field-help">
          Character-image generation is not represented as available.
        </p>
      )}
      {error ? (
        <div className="form-error" role="alert">
          {error}
        </div>
      ) : null}
      <button
        className="button button--secondary"
        disabled={state === "saving"}
        onClick={() => void save()}
        type="button"
      >
        Save character
      </button>
    </article>
  );
}

export function WorldGuidePanel({
  projectId,
  characters,
  scenes,
  onCharacters,
}: {
  projectId: string;
  characters: StudioCharacter[];
  scenes: StudioScene[];
  onCharacters: (items: StudioCharacter[]) => void;
}) {
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");
  const locations = useMemo(
    () => [
      ...new Set(scenes.map((scene) => scene.location.trim()).filter(Boolean)),
    ],
    [scenes],
  );
  async function add() {
    setAdding(true);
    setError("");
    try {
      const created = await createCharacter(projectId, {
        name: `Character ${characters.length + 1}`,
        role: "",
        ageRange: "",
        personality: "",
        biography: "",
        relationships: "",
        likenessConsentConfirmed: false,
      });
      onCharacters([...characters, created]);
    } catch (reason) {
      setError(
        reason instanceof StudioError
          ? reason.message
          : "The character could not be added.",
      );
    } finally {
      setAdding(false);
    }
  }
  return (
    <section className="studio-panel" aria-labelledby="world-heading">
      <div className="studio-panel__heading">
        <div>
          <span className="eyebrow">CONTINUITY</span>
          <h2 id="world-heading">Characters and world guide</h2>
          <p>
            Keep recurring details consistent. No reference images are generated
            on this screen.
          </p>
        </div>
        <button
          className="button button--primary"
          disabled={adding}
          onClick={() => void add()}
          type="button"
        >
          Add character
        </button>
      </div>
      {locations.length ? (
        <div className="world-locations">
          <h3>Recurring locations</h3>
          <div>
            {locations.map((location) => (
              <span key={location}>{location}</span>
            ))}
          </div>
        </div>
      ) : (
        <div className="studio-empty">
          <h3>No locations yet</h3>
          <p>Locations entered in the storyboard will appear here.</p>
        </div>
      )}
      {error ? (
        <div className="form-error" role="alert">
          {error}
        </div>
      ) : null}
      {characters.length ? (
        <div className="character-builder-preview">
          <div>
            {characters.slice(0, 5).map((character, index) => (
              <span key={character.id}>
                <img src={cinematicArtwork(index)} alt="" />
                <b>{character.name}</b>
                <small>{character.role || "Character"}</small>
              </span>
            ))}
          </div>
          <img src={cinematicArtwork(0)} alt="" />
          <section>
            <span className="eyebrow">SELECTED CHARACTER</span>
            <h3>{characters[0].name}</h3>
            <p>
              {characters[0].biography ||
                "Add biography and continuity details below."}
            </p>
          </section>
        </div>
      ) : null}
      <div className="character-grid">
        {characters.map((character) => (
          <CharacterCard
            character={character}
            key={character.id}
            projectId={projectId}
            onSaved={(saved) =>
              onCharacters(
                characters.map((entry) =>
                  entry.id === saved.id ? saved : entry,
                ),
              )
            }
          />
        ))}
      </div>
      {!characters.length ? (
        <div className="studio-empty">
          <h3>No characters extracted</h3>
          <p>
            Add only the characters supported by your screenplay. Automatic
            extraction requires an available AI provider.
          </p>
        </div>
      ) : null}
    </section>
  );
}
