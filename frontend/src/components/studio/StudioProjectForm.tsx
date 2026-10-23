"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { cinematicArtwork } from "@/components/catalog/cinematicArtwork";
import type { Genre } from "@/lib/catalog/types";
import {
  createProject,
  listSourceStories,
  StudioError,
} from "@/lib/studio/client";
import type { TextStory } from "@/lib/writing/types";
import { StudioFlowSidebar } from "./StudioFlowSidebar";

const visualDirections = [
  "Epic cinematic adventure",
  "Mythic spirits",
  "Afrofuturist world",
  "Royal drama",
] as const;

export function StudioProjectForm({
  genres,
  initialStoryId,
}: {
  genres: Genre[];
  initialStoryId: string;
}) {
  const router = useRouter();
  const [stories, setStories] = useState<TextStory[]>([]);
  const [sourceStoryId, setSourceStoryId] = useState(initialStoryId);
  const [title, setTitle] = useState("");
  const [storyConcept, setStoryConcept] = useState("");
  const [genreId, setGenreId] = useState("");
  const [language, setLanguage] = useState("English");
  const [audience, setAudience] = useState("General audiences");
  const [duration, setDuration] = useState("102");
  const [visualStyle, setVisualStyle] = useState<
    (typeof visualDirections)[number]
  >(visualDirections[0]);
  const [targetFormat, setTargetFormat] = useState("16:9 feature film");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const selectedStory = useMemo(
    () => stories.find((story) => story.id === sourceStoryId),
    [sourceStoryId, stories],
  );

  useEffect(() => {
    void listSourceStories()
      .then(setStories)
      .catch(() => setError("Your source stories could not be loaded."));
  }, []);

  useEffect(() => {
    if (!selectedStory) return;
    setTitle((current) => current || selectedStory.title);
    setStoryConcept(
      (current) => current || selectedStory.synopsis || selectedStory.title,
    );
    setGenreId((current) => current || selectedStory.genreId || "");
  }, [selectedStory]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const project = await createProject({
        clientRequestId: crypto.randomUUID(),
        sourceStoryId: sourceStoryId || null,
        title,
        description: (selectedStory?.synopsis || storyConcept).slice(0, 2000),
        storyConcept,
        genreId,
        language,
        intendedAudience: audience,
        estimatedDurationMinutes: Number(duration),
        visualStyle,
        targetFormat,
      });
      router.push(`/studio/projects/${project.id}/script-editor`);
    } catch (reason) {
      setError(
        reason instanceof StudioError
          ? reason.message
          : "The movie project could not be created.",
      );
      setSubmitting(false);
    }
  }

  return (
    <main className="studio-flow-layout studio-flow-layout--new">
      <StudioFlowSidebar active="new" />
      <div className="studio-flow-content studio-flow-content--new">
        <header className="studio-new-heading">
          <h1>Create a New Movie Project</h1>
          <p>Turn your imagination into an unforgettable cinematic story.</p>
        </header>
        <form className="studio-form studio-new-form" onSubmit={submit}>
          <label className="studio-source-field">
            Source story <span>(optional)</span>
            <select
              value={sourceStoryId}
              onChange={(event) => setSourceStoryId(event.target.value)}
            >
              <option value="">Start from a new concept</option>
              {stories.map((story) => (
                <option key={story.id} value={story.id}>
                  {story.title || "Untitled"} · {story.status}
                </option>
              ))}
            </select>
          </label>
          {selectedStory ? (
            <div className="studio-source-confirm">
              <strong>{selectedStory.title}</strong>
              <span>
                {selectedStory.status} · {selectedStory.chapters.length}{" "}
                chapters
              </span>
              <p>The original story remains unchanged.</p>
            </div>
          ) : null}
          <label>
            Project Name
            <input
              required
              maxLength={200}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Whispers of the Volcano"
            />
          </label>
          <label>
            Concept Prompt
            <textarea
              required
              rows={4}
              maxLength={4000}
              value={storyConcept}
              onChange={(event) => setStoryConcept(event.target.value)}
              placeholder="Describe the world, central character, conflict, and cinematic tone…"
            />
            <small>{storyConcept.length}/4000</small>
          </label>
          <div className="studio-form-grid studio-form-grid--project-meta">
            <label>
              Genre
              <select
                required
                value={genreId}
                onChange={(event) => setGenreId(event.target.value)}
              >
                <option value="">Choose a genre</option>
                {genres.map((genre) => (
                  <option key={genre.id} value={genre.id}>
                    {genre.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Duration
              <select
                required
                value={duration}
                onChange={(event) => setDuration(event.target.value)}
              >
                <option value="8">Short film (5–10 min)</option>
                <option value="30">Episode (20–30 min)</option>
                <option value="60">Featurette (45–60 min)</option>
                <option value="102">Feature film (90–120 min)</option>
              </select>
            </label>
          </div>
          <div className="studio-production-details">
            <label>
              Language
              <input
                required
                maxLength={40}
                value={language}
                onChange={(event) => setLanguage(event.target.value)}
                placeholder="e.g. English"
              />
            </label>
            <label>
              Intended audience
              <input
                required
                maxLength={120}
                value={audience}
                onChange={(event) => setAudience(event.target.value)}
                placeholder="e.g. Teens and adults"
              />
            </label>
            <label>
              Aspect ratio / format
              <input
                required
                maxLength={40}
                value={targetFormat}
                onChange={(event) => setTargetFormat(event.target.value)}
                placeholder="e.g. 16:9 short film"
              />
            </label>
          </div>
          <fieldset className="studio-template-picker">
            <legend>Choose a Template</legend>
            <div>
              {visualDirections.map((direction, index) => (
                <label key={direction}>
                  <input
                    checked={visualStyle === direction}
                    name="visual-style"
                    onChange={() => setVisualStyle(direction)}
                    required
                    type="radio"
                  />
                  <img src={cinematicArtwork(index)} alt="" />
                  <strong>{direction}</strong>
                </label>
              ))}
            </div>
          </fieldset>
          {error ? (
            <div className="form-error" role="alert">
              {error}
            </div>
          ) : null}
          <div className="studio-form-actions">
            <Link className="button button--secondary" href="/studio">
              Cancel
            </Link>
            <button
              className="button button--primary"
              disabled={submitting}
              type="submit"
            >
              {submitting ? "Creating project…" : "Create movie project"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
