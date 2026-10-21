"use client";

import { useState } from "react";
import {
  cancelGeneration,
  retryGeneration,
  StudioError,
} from "@/lib/studio/client";
import type { GenerationJob, StudioProject } from "@/lib/studio/types";

export function GenerationJobsPanel({
  project,
  jobs,
  onJobs,
  onUseProposal,
}: {
  project: StudioProject;
  jobs: GenerationJob[];
  onJobs: () => Promise<void>;
  onUseProposal: (proposal: string) => void;
}) {
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");
  async function retry(job: GenerationJob) {
    const cost =
      job.creditCost === 0
        ? "no credits"
        : `${job.creditCost} credits, subject to server re-estimation`;
    if (
      !window.confirm(
        `Retry this failed ${job.generationType.replaceAll("_", " ")} job for “${project.title}”? Expected cost: ${cost}.`,
      )
    )
      return;
    setBusy(job.id);
    setError("");
    try {
      await retryGeneration(job.id, crypto.randomUUID());
      await onJobs();
    } catch (reason) {
      setError(
        reason instanceof StudioError
          ? reason.message
          : "The failed job could not be retried.",
      );
    } finally {
      setBusy(null);
    }
  }
  async function cancel(job: GenerationJob) {
    if (
      !window.confirm(
        "Cancel this active generation job? Reserved credits will be released according to the server policy.",
      )
    )
      return;
    setBusy(job.id);
    try {
      await cancelGeneration(job.id);
      await onJobs();
    } catch (reason) {
      setError(
        reason instanceof StudioError
          ? reason.message
          : "The job could not be cancelled.",
      );
    } finally {
      setBusy(null);
    }
  }
  return (
    <section className="studio-panel" aria-labelledby="jobs-heading">
      <div className="studio-panel__heading">
        <div>
          <span className="eyebrow">DURABLE JOBS</span>
          <h2 id="jobs-heading">Generation status</h2>
          <p>
            Jobs are stored by the backend. You can leave and return without
            losing their state.
          </p>
        </div>
        <button
          className="button button--secondary"
          onClick={() => void onJobs()}
          type="button"
        >
          Refresh
        </button>
      </div>
      {error ? (
        <div className="form-error" role="alert">
          {error}
        </div>
      ) : null}
      {jobs.length ? (
        <div className="job-list">
          {jobs.map((job) => (
            <article className="job-card" key={job.id}>
              <header>
                <div>
                  <span className="eyebrow">
                    {job.generationType.replaceAll("_", " ")}
                  </span>
                  <h3>Job {job.id.slice(0, 8)}</h3>
                </div>
                <span className={`status-pill status-pill--${job.status}`}>
                  {job.status}
                </span>
              </header>
              <dl>
                <div>
                  <dt>Provider</dt>
                  <dd>{job.providerIdentifier}</dd>
                </div>
                <div>
                  <dt>Confirmed cost</dt>
                  <dd>{job.creditCost} credits</dd>
                </div>
                <div>
                  <dt>Scene</dt>
                  <dd>
                    {job.sceneId
                      ? job.sceneId.slice(0, 8)
                      : "Project screenplay"}
                  </dd>
                </div>
              </dl>
              {job.isMock ? (
                <div className="mock-output">
                  <strong>SIMULATED — NOT REAL MEDIA</strong>
                  <p>
                    {job.providerOutput?.notice ||
                      "This development job did not call an external provider."}
                  </p>
                </div>
              ) : null}
              {job.failureReason ? (
                <div className="form-error">{job.failureReason}</div>
              ) : null}
              {job.providerOutput?.proposal ? (
                <div className="proposal-output">
                  <pre>{job.providerOutput.proposal}</pre>
                  {job.generationType === "script" ? (
                    <button
                      className="button button--secondary"
                      onClick={() =>
                        onUseProposal(job.providerOutput?.proposal ?? "")
                      }
                      type="button"
                    >
                      Copy proposal into screenplay editor
                    </button>
                  ) : null}
                </div>
              ) : null}
              {job.generationType === "scene_video" &&
              !job.providerOutput?.proposal ? (
                <div className="asset-state asset-state--empty">
                  No verified video asset is attached. A video player is
                  intentionally not shown.
                </div>
              ) : null}
              <div className="studio-action-row">
                {job.status === "failed" ? (
                  <button
                    className="button button--primary"
                    disabled={busy === job.id}
                    onClick={() => void retry(job)}
                    type="button"
                  >
                    Retry with confirmation
                  </button>
                ) : null}
                {job.status === "queued" || job.status === "processing" ? (
                  <button
                    className="button button--secondary"
                    disabled={busy === job.id}
                    onClick={() => void cancel(job)}
                    type="button"
                  >
                    Cancel job
                  </button>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="studio-empty">
          <h3>No generation jobs</h3>
          <p>
            Estimate and confirm a screenplay or scene request before any job is
            created.
          </p>
        </div>
      )}
    </section>
  );
}
