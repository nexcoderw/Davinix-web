"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Icon } from "@/components/icons/Icon";
import { parseMovie } from "@/lib/catalog/api";
import type { CatalogTitle } from "@/lib/catalog/types";
import {
  platformRequest,
  PlatformError,
  resultList,
} from "@/lib/platform/client";
import { homeCardArtwork } from "./homeArtwork";

interface ProgressResponse {
  id: string;
  movie_detail: unknown;
  position_seconds: number;
  duration_seconds: number;
}

interface ProgressItem {
  id: string;
  movie: CatalogTitle;
  position: number;
  duration: number;
}

function timeLeft(item: ProgressItem): string {
  const seconds = Math.max(0, item.duration - item.position);
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.max(1, Math.ceil((seconds % 3600) / 60));
  return hours ? `${hours}h ${minutes}m left` : `${minutes}m left`;
}

export function ContinueWatchingRow({
  contentType,
}: {
  contentType?: CatalogTitle["contentType"];
} = {}) {
  const [status, setStatus] = useState<"loading" | "ready" | "guest" | "error">(
    "loading",
  );
  const [items, setItems] = useState<ProgressItem[]>([]);

  const load = useCallback(async () => {
    setStatus("loading");
    try {
      const value = await platformRequest<unknown>(
        "me/continue-watching?page_size=8",
      );
      setItems(
        resultList<ProgressResponse>(value).flatMap((row) => {
          const movie = parseMovie(row.movie_detail);
          return movie && (!contentType || movie.contentType === contentType)
            ? [
                {
                  id: row.id,
                  movie,
                  position: row.position_seconds,
                  duration: row.duration_seconds,
                },
              ]
            : [];
        }),
      );
      setStatus("ready");
    } catch (error) {
      setStatus(
        error instanceof PlatformError && error.status === 401
          ? "guest"
          : "error",
      );
    }
  }, [contentType]);

  useEffect(() => void load(), [load]);

  if (status === "guest" || (status === "ready" && !items.length)) return null;

  return (
    <section className="home-continue" aria-labelledby="continue-home-title">
      <div className="home-section-heading">
        <h2 id="continue-home-title">
          Continue Watching <span aria-hidden="true">›</span>
        </h2>
        <Link href="/library">View all</Link>
      </div>
      {status === "loading" ? (
        <div
          className="continue-row"
          aria-label="Loading continue watching"
          aria-busy="true"
        >
          {[0, 1, 2, 3].map((item) => (
            <div className="continue-card continue-card--loading" key={item} />
          ))}
        </div>
      ) : status === "error" ? (
        <div className="home-inline-error" role="alert">
          <span>Continue Watching is temporarily unavailable.</span>
          <button type="button" onClick={() => void load()}>
            Try again
          </button>
        </div>
      ) : (
        <div className="continue-row">
          {items.map((item, index) => {
            const ratio = item.duration
              ? Math.min(100, (item.position / item.duration) * 100)
              : 0;
            return (
              <article className="continue-card" key={item.id}>
                <Link
                  className="continue-card__art"
                  href={`/movies/${item.movie.id}/watch`}
                  aria-label={`Resume ${item.movie.title}`}
                >
                  <img src={homeCardArtwork(index)} alt="" />
                  <span className="continue-card__play">
                    <Icon name="play" />
                  </span>
                  <span className="continue-card__more" aria-hidden="true">
                    •••
                  </span>
                </Link>
                <div
                  className="continue-card__progress"
                  aria-label={`${Math.round(ratio)} percent watched`}
                >
                  <span style={{ width: `${ratio}%` }} />
                </div>
                <div className="continue-card__copy">
                  <h3>{item.movie.title}</h3>
                  <span>{timeLeft(item)}</span>
                  <p>
                    {item.movie.releaseDate
                      ? new Date(item.movie.releaseDate).getUTCFullYear()
                      : "Coming soon"}
                    {item.movie.genres[0]?.name
                      ? ` · ${item.movie.genres[0].name}`
                      : ""}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
