"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { MediaArtwork } from "@/components/catalog/MediaArtwork";
import { parseMovie } from "@/lib/catalog/api";
import type { CatalogTitle } from "@/lib/catalog/types";
import {
  platformRequest,
  PlatformError,
  resultList,
} from "@/lib/platform/client";

interface WatchlistRow {
  id: string;
  movie: unknown;
  added_at: string;
}

interface ProgressRow {
  id: string;
  movie_detail: unknown;
  position_seconds: number;
  duration_seconds: number;
  last_watched_at: string;
}

interface LibraryMovie {
  rowId: string;
  movie: CatalogTitle;
  progress?: ProgressRow;
}

function message(reason: unknown): string {
  return reason instanceof PlatformError
    ? reason.message
    : "Your library could not be loaded.";
}

export function LibraryHub() {
  const [watchlist, setWatchlist] = useState<LibraryMovie[]>([]);
  const [progress, setProgress] = useState<LibraryMovie[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setStatus("loading");
    try {
      const [watchlistValue, progressValue] = await Promise.all([
        platformRequest<unknown>("me/watchlist?page_size=50"),
        platformRequest<unknown>("me/continue-watching?page_size=50"),
      ]);
      setWatchlist(
        resultList<WatchlistRow>(watchlistValue).flatMap((row) => {
          const movie = parseMovie(row.movie);
          return movie ? [{ rowId: row.id, movie }] : [];
        }),
      );
      setProgress(
        resultList<ProgressRow>(progressValue).flatMap((row) => {
          const movie = parseMovie(row.movie_detail);
          return movie ? [{ rowId: row.id, movie, progress: row }] : [];
        }),
      );
      setStatus("ready");
    } catch (reason) {
      setError(message(reason));
      setStatus("error");
    }
  }, []);

  useEffect(() => void load(), [load]);

  async function removeWatchlist(movieId: string) {
    try {
      await platformRequest<void>(`me/watchlist/${movieId}`, {
        method: "DELETE",
      });
      setWatchlist((items) =>
        items.filter((item) => item.movie.id !== movieId),
      );
    } catch (reason) {
      setError(message(reason));
    }
  }

  async function removeProgress(progressId: string) {
    try {
      await platformRequest<void>(`me/watch-progress/${progressId}`, {
        method: "DELETE",
      });
      setProgress((items) => items.filter((item) => item.rowId !== progressId));
    } catch (reason) {
      setError(message(reason));
    }
  }

  if (status === "loading")
    return <div className="platform-state">Loading your library…</div>;
  if (status === "error")
    return (
      <div className="platform-state platform-state--error" role="alert">
        <p>{error}</p>
        <button
          className="button button--secondary"
          onClick={() => void load()}
        >
          Try again
        </button>
      </div>
    );

  return (
    <main className="platform-page">
      <header className="platform-hero">
        <span className="eyebrow">YOUR SPACE</span>
        <h1>My Library</h1>
        <p>
          Saved titles and playback progress come directly from your DANIVIX
          account.
        </p>
      </header>
      {error ? (
        <div className="form-error" role="alert">
          {error}
        </div>
      ) : null}
      <section className="platform-section" aria-labelledby="continue-heading">
        <div className="platform-section__heading">
          <div>
            <span className="eyebrow">RESUME</span>
            <h2 id="continue-heading">Continue watching</h2>
          </div>
        </div>
        {progress.length ? (
          <div className="library-grid">
            {progress.map(({ rowId, movie, progress: item }) => {
              const ratio = item?.duration_seconds
                ? Math.min(
                    100,
                    (item.position_seconds / item.duration_seconds) * 100,
                  )
                : 0;
              return (
                <article className="library-card" key={rowId}>
                  <Link href={`/movies/${movie.id}/watch`}>
                    <MediaArtwork
                      src={movie.backdropUrl || movie.posterUrl}
                      alt={movie.title}
                    />
                  </Link>
                  <div className="library-card__copy">
                    <h3>{movie.title}</h3>
                    <div
                      className="progress-track"
                      aria-label={`${Math.round(ratio)} percent watched`}
                    >
                      <span style={{ width: `${ratio}%` }} />
                    </div>
                    <div className="platform-actions">
                      <Link
                        className="text-link"
                        href={`/movies/${movie.id}/watch`}
                      >
                        Resume
                      </Link>
                      <button
                        className="text-button"
                        onClick={() => void removeProgress(rowId)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="platform-empty">Nothing is in progress yet.</div>
        )}
      </section>
      <section className="platform-section" aria-labelledby="watchlist-heading">
        <div className="platform-section__heading">
          <div>
            <span className="eyebrow">SAVED</span>
            <h2 id="watchlist-heading">My watchlist</h2>
          </div>
          <Link className="text-link" href="/explore">
            Explore titles
          </Link>
        </div>
        {watchlist.length ? (
          <div className="library-grid">
            {watchlist.map(({ movie }) => (
              <article className="library-card" key={movie.id}>
                <Link href={`/movies/${movie.id}`}>
                  <MediaArtwork src={movie.posterUrl} alt={movie.title} />
                </Link>
                <div className="library-card__copy">
                  <h3>{movie.title}</h3>
                  <button
                    className="text-button"
                    onClick={() => void removeWatchlist(movie.id)}
                  >
                    Remove from list
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="platform-empty">Your watchlist is empty.</div>
        )}
      </section>
    </main>
  );
}
