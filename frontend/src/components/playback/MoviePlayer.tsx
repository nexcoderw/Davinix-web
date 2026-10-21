"use client";

import { useEffect, useRef, useState } from "react";
import { browserCsrfToken } from "@/lib/auth/client";
import { jsonBody, platformRequest } from "@/lib/platform/client";
import { HlsVideo } from "./HlsVideo";

type State =
  | { status: "loading" }
  | { status: "ready"; manifestUrl: string }
  | { status: "error"; message: string };

export function MoviePlayer({
  movieId,
  title,
  poster,
}: {
  movieId: string;
  title: string;
  poster: string;
}) {
  const [state, setState] = useState<State>({ status: "loading" });
  const lastSaved = useRef(0);

  useEffect(() => {
    const controller = new AbortController();
    async function start() {
      try {
        const csrf = await browserCsrfToken();
        const response = await fetch("/api/playback/session", {
          method: "POST",
          credentials: "same-origin",
          headers: { "content-type": "application/json", "x-csrf-token": csrf },
          body: JSON.stringify({ movieId }),
          signal: controller.signal,
        });
        const body = (await response.json()) as {
          manifestUrl?: unknown;
          detail?: unknown;
        };
        if (!response.ok || typeof body.manifestUrl !== "string")
          throw new Error(
            typeof body.detail === "string"
              ? body.detail
              : "Playback is unavailable.",
          );
        setState({ status: "ready", manifestUrl: body.manifestUrl });
      } catch (error) {
        if (controller.signal.aborted) return;
        setState({
          status: "error",
          message:
            error instanceof Error ? error.message : "Playback is unavailable.",
        });
      }
    }
    void start();
    return () => controller.abort();
  }, [movieId]);

  function saveProgress(positionSeconds: number, durationSeconds: number) {
    if (
      !Number.isFinite(positionSeconds) ||
      !Number.isFinite(durationSeconds) ||
      durationSeconds <= 0
    )
      return;
    const now = Date.now();
    const atEnd = positionSeconds >= durationSeconds - 1;
    if (!atEnd && now - lastSaved.current < 10_000) return;
    lastSaved.current = now;
    void platformRequest("me/watch-progress", {
      method: "PUT",
      ...jsonBody({
        movie: movieId,
        position_seconds: Math.max(0, Math.floor(positionSeconds)),
        duration_seconds: Math.max(1, Math.ceil(durationSeconds)),
      }),
    }).catch(() => undefined);
  }

  if (state.status === "loading")
    return <div className="player-message">Preparing your secure stream…</div>;
  if (state.status === "error")
    return (
      <div className="player-message" role="alert">
        {state.message}
      </div>
    );
  return (
    <HlsVideo
      source={state.manifestUrl}
      title={title}
      poster={poster}
      onProgress={saveProgress}
    />
  );
}
