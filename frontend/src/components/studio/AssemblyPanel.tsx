"use client";

import { useState } from "react";
import { cinematicArtwork } from "@/components/catalog/cinematicArtwork";
import { StudioError, submitPublication } from "@/lib/studio/client";
import type {
  MovieExport,
  PublicationSubmission,
  StudioProject,
  StudioScene,
} from "@/lib/studio/types";

export function AssemblyPanel({
  project,
  scenes,
  exports,
  publication,
  onPublication,
}: {
  project: StudioProject;
  scenes: StudioScene[];
  exports: MovieExport[];
  publication: PublicationSubmission | null;
  onPublication: (value: PublicationSubmission) => void;
}) {
  const [ageRating, setAgeRating] = useState("");
  const [rights, setRights] = useState(false);
  const [disclosure, setDisclosure] = useState("");
  const [warnings, setWarnings] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const completedExport = exports.find((item) => item.status === "completed");
  const readyScenes = scenes.filter(
    (scene) => scene.selectedMediaStatus === "ready",
  );
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (
      !window.confirm(
        `Submit “${project.title}” for moderation review? This does not publish automatically.`,
      )
    )
      return;
    setSubmitting(true);
    setError("");
    try {
      onPublication(
        await submitPublication(project.id, {
          ageRating,
          rightsDeclaration: rights,
          aiDisclosure: disclosure,
          contentWarnings: warnings,
        }),
      );
    } catch (reason) {
      setError(
        reason instanceof StudioError
          ? reason.message
          : "The movie could not be submitted for review.",
      );
    } finally {
      setSubmitting(false);
    }
  }
  return (
    <section className="studio-panel" aria-labelledby="finish-heading">
      <div className="studio-panel__heading">
        <div>
          <span className="eyebrow">FINALIZATION</span>
          <h2 id="finish-heading">Assembly, preview, and publishing</h2>
          <p>Only verified media can become a playable movie.</p>
        </div>
      </div>
      <div className="publish-movie-preview">
        <img src={cinematicArtwork(0)} alt="" />
        <div>
          <span className="eyebrow">A DANIVIX ORIGINAL</span>
          <h3>{project.title}</h3>
          <p>{project.description}</p>
          <dl>
            <div>
              <dt>Genre</dt>
              <dd>{project.genreName || "Unspecified"}</dd>
            </div>
            <div>
              <dt>Duration</dt>
              <dd>{project.estimatedDurationMinutes} minutes</dd>
            </div>
            <div>
              <dt>Format</dt>
              <dd>{project.targetFormat}</dd>
            </div>
          </dl>
        </div>
      </div>
      <div className="assembly-grid">
        <article className="assembly-state">
          <span className="eyebrow">SCENE MEDIA</span>
          <strong>
            {readyScenes.length} of {scenes.length} ready
          </strong>
          <p>Completed scenes remain preserved when another job fails.</p>
        </article>
        <article className="assembly-state assembly-state--unavailable">
          <span className="eyebrow">ASSEMBLY UNAVAILABLE</span>
          <strong>No verified renderer is configured</strong>
          <p>
            Davinix has no production storage and FFmpeg assembly pipeline yet.
            No playable final movie is claimed.
          </p>
        </article>
      </div>
      {exports.length ? (
        <div className="export-history">
          <h3>Export history</h3>
          {exports.map((item) => (
            <div key={item.id}>
              <span className={`status-pill status-pill--${item.status}`}>
                {item.status}
              </span>
              <p>{item.failureReason || "Export record available."}</p>
            </div>
          ))}
        </div>
      ) : null}
      {publication ? (
        <div className="publication-state">
          <span className="eyebrow">MODERATION SUBMISSION</span>
          <h3>{publication.reviewStatus.replaceAll("_", " ")}</h3>
          <p>
            {publication.reviewNotes ||
              "The submission is awaiting an independent review decision."}
          </p>
        </div>
      ) : (
        <form className="publication-form" onSubmit={submit}>
          <h3>Submit for publication review</h3>
          <p>
            Submission remains locked until a verified completed export exists.
            Creators cannot approve their own movies.
          </p>
          <div className="studio-form-grid">
            <label>
              Age rating
              <input
                required
                value={ageRating}
                onChange={(event) => setAgeRating(event.target.value)}
              />
            </label>
            <label>
              Content warnings
              <input
                required
                value={warnings}
                onChange={(event) => setWarnings(event.target.value)}
              />
            </label>
          </div>
          <label>
            AI disclosure
            <textarea
              required
              rows={3}
              value={disclosure}
              onChange={(event) => setDisclosure(event.target.value)}
            />
          </label>
          <label className="check-field">
            <input
              checked={rights}
              onChange={(event) => setRights(event.target.checked)}
              required
              type="checkbox"
            />
            I declare that I own or control the rights needed for this
            submission.
          </label>
          {error ? (
            <div className="form-error" role="alert">
              {error}
            </div>
          ) : null}
          <button
            className="button button--primary"
            disabled={!completedExport || submitting}
            type="submit"
          >
            {submitting
              ? "Submitting…"
              : completedExport
                ? "Submit for review"
                : "Completed export required"}
          </button>
        </form>
      )}
    </section>
  );
}
