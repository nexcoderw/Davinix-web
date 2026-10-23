"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { MediaArtwork } from "@/components/catalog/MediaArtwork";
import { cinematicArtwork } from "@/components/catalog/cinematicArtwork";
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

type LibraryView = "all" | "watchlist" | "history";

function year(movie: CatalogTitle): string {
  return movie.releaseDate
    ? new Date(movie.releaseDate).getUTCFullYear().toString()
    : "Coming soon";
}

function timeLabel(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return hours ? `${hours}h ${minutes}m` : `${minutes}m`;
}

function message(reason: unknown): string {
  return reason instanceof PlatformError
    ? reason.message
    : "Your library could not be loaded.";
}

export function LibraryHub({ view = "all" }: { view?: LibraryView }) {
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

  const showWatchlist = view === "all" || view === "watchlist";
  const showHistory = view === "all" || view === "history";

  return (
    <main className={`library-showcase library-showcase--${view}`}>
      <header className="library-showcase__header">
        <h1>
          {view === "history"
            ? "Watch History"
            : view === "watchlist"
              ? "My List"
              : "My Library"}
        </h1>
        <p>
          {view === "history"
            ? "Continue your journey"
            : view === "watchlist"
              ? "Your saved movies and series"
              : "Saved titles and viewing progress from your DANIVIX account."}
        </p>
      </header>
      <nav className="library-tabs" aria-label="Library views">
        <Link
          href="/my-list"
          aria-current={view === "watchlist" ? "page" : undefined}
        >
          My List <span>{watchlist.length}</span>
        </Link>
        <Link
          href="/watch-history"
          aria-current={view === "history" ? "page" : undefined}
        >
          Watch History <span>{progress.length}</span>
        </Link>
      </nav>
      {error ? (
        <div className="form-error" role="alert">
          {error}
        </div>
      ) : null}
      {showHistory ? (
        <section className="history-list" aria-labelledby="continue-heading">
          <div className="history-list__date">
            <h2 id="continue-heading">Recent</h2>
          </div>
          {progress.length ? (
            <div>
              {progress.map(({ rowId, movie, progress: item }, index) => {
                const ratio = item?.duration_seconds
                  ? Math.min(
                      100,
                      (item.position_seconds / item.duration_seconds) * 100,
                    )
                  : 0;
                return (
                  <article className="history-row" key={rowId}>
                    <Link
                      className="history-row__art"
                      href={`/movies/${movie.id}/watch`}
                    >
                      <MediaArtwork
                        src={
                          movie.backdropUrl ||
                          movie.posterUrl ||
                          cinematicArtwork(index, 1)
                        }
                        alt={movie.title}
                      />
                    </Link>
                    <div className="history-row__copy">
                      <h3>{movie.title}</h3>
                      <p>
                        {movie.contentType === "series"
                          ? "Series"
                          : timeLabel(item?.position_seconds ?? 0)}
                      </p>
                    </div>
                    <div className="history-row__progress">
                      <div
                        className="progress-track"
                        aria-label={`${Math.round(ratio)} percent watched`}
                      >
                        <span style={{ width: `${ratio}%` }} />
                      </div>
                      <span>{Math.round(ratio)}%</span>
                    </div>
                    <span>{timeLabel(item?.duration_seconds ?? 0)}</span>
                    <Link
                      className="button button--primary button--compact"
                      href={`/movies/${movie.id}/watch`}
                    >
                      {ratio >= 95 ? "Watch Again" : "Resume"}
                    </Link>
                    <button
                      className="history-row__remove"
                      aria-label={`Remove ${movie.title} from watch history`}
                      onClick={() => void removeProgress(rowId)}
                    >
                      ×
                    </button>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="platform-empty">Nothing is in progress yet.</div>
          )}
        </section>
      ) : null}
      {showWatchlist ? (
        <section className="saved-list" aria-labelledby="watchlist-heading">
          <h2 className="sr-only" id="watchlist-heading">
            Saved titles
          </h2>
          {watchlist.length ? (
            <div className="saved-grid">
              {watchlist.map(({ movie }, index) => (
                <article className="saved-card" key={movie.id}>
                  <Link href={`/movies/${movie.id}`}>
                    <MediaArtwork
                      src={movie.posterUrl || cinematicArtwork(index)}
                      alt={movie.title}
                    />
                  </Link>
                  <div className="saved-card__copy">
                    <h3>{movie.title}</h3>
                    <p>
                      {movie.contentType === "series" ? "Series" : "Movie"} ·{" "}
                      {year(movie)}
                    </p>
                  </div>
                  <button
                    className="saved-card__bookmark"
                    aria-label={`Remove ${movie.title} from My List`}
                    onClick={() => void removeWatchlist(movie.id)}
                  >
                    ◆
                  </button>
                </article>
              ))}
            </div>
          ) : (
            <div className="platform-empty">Your watchlist is empty.</div>
          )}
        </section>
      ) : null}
    </main>
  );
}
