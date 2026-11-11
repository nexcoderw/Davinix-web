"use client";

import Link from "next/link";
import { useState } from "react";
import {
  estimateGeneration,
  startGeneration,
  StudioError,
} from "@/lib/studio/client";
import type {
  GenerationEstimate,
  GenerationJob,
  GenerationType,
} from "@/lib/studio/types";

export function GenerationControl({
  projectId,
  projectTitle,
  generationType,
  sceneId,
  prompt,
  label,
  onStarted,
  onContinueAsStory,
  storyActionPending = false,
}: {
  projectId: string;
  projectTitle: string;
  generationType: GenerationType;
  sceneId?: string;
  prompt: string;
  label: string;
  onStarted: (job: GenerationJob) => void;
  onContinueAsStory?: () => void;
  storyActionPending?: boolean;
}) {
  const [estimate, setEstimate] = useState<GenerationEstimate | null>(null);
  const [state, setState] = useState<"idle" | "estimating" | "submitting">(
    "idle",
  );
  const [error, setError] = useState("");
  async function calculate() {
    setState("estimating");
    setError("");
    try {
      setEstimate(await estimateGeneration(projectId, generationType, sceneId));
    } catch (reason) {
      setError(
        reason instanceof StudioError
          ? reason.message
          : "The cost estimate is unavailable.",
      );
    } finally {
      setState("idle");
    }
  }
  async function confirm() {
    if (!estimate) return;
    const cost =
      estimate.creditCost === 0
        ? "no credits"
        : `${estimate.creditCost} credits`;
    if (
      !window.confirm(
        `Confirm ${label.toLowerCase()} for “${projectTitle}” at an estimated cost of ${cost}? The server will validate the cost and balance again.`,
      )
    )
      return;
    setState("submitting");
    setError("");
    try {
      const job = await startGeneration({
        projectId,
        generationType,
        sceneId,
        prompt,
        idempotencyKey: crypto.randomUUID(),
      });
      onStarted(job);
      setEstimate(null);
    } catch (reason) {
      setError(
        reason instanceof StudioError
          ? reason.message
          : "Generation could not be started.",
      );
    } finally {
      setState("idle");
    }
  }
  const insufficient = Boolean(
    estimate && estimate.creditCost > estimate.availableCredits,
  );
  return (
    <div className="generation-control">
      <button
        className="button button--secondary"
        disabled={!prompt.trim() || state !== "idle"}
        onClick={() => void calculate()}
        type="button"
      >
        {state === "estimating" ? "Calculating…" : `Estimate ${label}`}
      </button>
      {estimate ? (
        <div
          className={`generation-estimate ${estimate.isMock ? "generation-estimate--mock" : ""}`}
        >
          <div>
            <span className="eyebrow">SERVER ESTIMATE</span>
            <strong>{estimate.creditCost} credits</strong>
            <span>
              {estimate.availableCredits} available · {estimate.reservedCredits}{" "}
              reserved
            </span>
          </div>
          <p>{estimate.notice}</p>
          <dl>
            <div>
              <dt>Provider</dt>
              <dd>{estimate.providerIdentifier}</dd>
            </div>
            <div>
              <dt>Pricing</dt>
              <dd>{estimate.pricingSource.replaceAll("_", " ")}</dd>
            </div>
          </dl>
          {estimate.isMock ? (
            <strong className="mock-label">SIMULATED OUTPUT — NO MEDIA</strong>
          ) : null}
          {insufficient ? (
            <div className="form-error" role="alert">
              Your available balance is below this estimate. No job has been
              submitted.
            </div>
          ) : null}
          {insufficient || !estimate.generationAvailable ? (
            <div className="generation-alternatives">
              <div>
                <strong>Choose how to continue</strong>
                <span>
                  Buy credits for AI generation, or publish your writing as a
                  free text story without creating a video.
                </span>
              </div>
              <div className="generation-alternatives__actions">
                <Link
                  className="button button--primary"
                  href="/billing#ai-credits"
                >
                  Buy AI credits
                </Link>
                {onContinueAsStory ? (
                  <button
                    className="button button--secondary"
                    disabled={storyActionPending}
                    onClick={onContinueAsStory}
                    type="button"
                  >
                    {storyActionPending
                      ? "Creating story draft…"
                      : "Continue as free story"}
                  </button>
                ) : null}
              </div>
            </div>
          ) : null}
          {!estimate.generationAvailable ? (
            <div className="studio-unavailable">
              Generation is currently unavailable. Your project and edits are
              preserved.
            </div>
          ) : (
            <button
              className="button button--primary"
              disabled={insufficient || state !== "idle"}
              onClick={() => void confirm()}
              type="button"
            >
              {state === "submitting"
                ? "Submitting…"
                : `Confirm ${estimate.creditCost}-credit generation`}
            </button>
          )}
        </div>
      ) : null}
      {error ? (
        <div className="form-error" role="alert">
          {error}
        </div>
      ) : null}
    </div>
  );
}
