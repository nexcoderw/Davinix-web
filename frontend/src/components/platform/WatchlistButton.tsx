"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  jsonBody,
  platformRequest,
  PlatformError,
  resultList,
} from "@/lib/platform/client";

interface WatchlistRow {
  movie?: { id?: string };
}

export function WatchlistButton({
  movieId,
  compact = false,
}: {
  movieId: string;
  compact?: boolean;
}) {
  const [saved, setSaved] = useState(false);
  const [ready, setReady] = useState(false);
  const [guest, setGuest] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    void platformRequest<unknown>("me/watchlist?page_size=50")
      .then((value) => {
        setSaved(
          resultList<WatchlistRow>(value).some(
            (row) => row.movie?.id === movieId,
          ),
        );
        setReady(true);
      })
      .catch((reason: unknown) => {
        if (reason instanceof PlatformError && reason.status === 401) {
          setGuest(true);
          setReady(true);
          return;
        }
        setError(
          reason instanceof Error ? reason.message : "Watchlist unavailable.",
        );
      });
  }, [movieId]);

  async function toggle() {
    setError("");
    try {
      await platformRequest<void>(
        saved ? `me/watchlist/${movieId}` : "me/watchlist",
        {
          method: saved ? "DELETE" : "POST",
          ...(saved ? {} : jsonBody({ movie_id: movieId })),
        },
      );
      setSaved(!saved);
      setReady(true);
    } catch (reason) {
      setError(
        reason instanceof PlatformError
          ? reason.message
          : "Watchlist could not be updated.",
      );
    }
  }

  return (
    <div className="watchlist-action">
      {guest ? (
        <Link
          className={compact ? "hero-save-action" : "button button--secondary"}
          href={`/login?returnTo=/movies/${movieId}`}
        >
          {compact ? "Save" : "Sign in to save"}
        </Link>
      ) : (
        <button
          className="button button--secondary"
          data-compact={compact || undefined}
          disabled={!ready}
          onClick={() => void toggle()}
        >
          {compact
            ? saved
              ? "Saved"
              : "Save"
            : ready
              ? saved
                ? "Remove from My List"
                : "Add to My List"
              : "Checking My List…"}
        </button>
      )}
      {error ? (
        <span className="field-error" role="alert">
          {error}
        </span>
      ) : null}
    </div>
  );
}
