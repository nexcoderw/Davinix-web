import Link from "next/link";
import type { CatalogTitle } from "@/lib/catalog/types";
import { Icon } from "@/components/icons/Icon";
import { WatchlistButton } from "@/components/platform/WatchlistButton";
import { HOME_ARTWORK } from "./homeArtwork";

function durationLabel(seconds: number | null): string | null {
  if (!seconds) return null;
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.round((seconds % 3600) / 60);
  return hours ? `${hours}h ${minutes}m` : `${minutes}m`;
}

export function Hero({ title }: { title: CatalogTitle | null }) {
  if (!title)
    return (
      <section className="hero hero--brand">
        <div className="hero__art" aria-hidden="true">
          <img src={HOME_ARTWORK.hero} alt="" />
        </div>
        <div className="hero__scrim" aria-hidden="true" />
        <div className="hero__content">
          <span className="eyebrow">DANIVIX · BEYOND WATCHING</span>
          <h1>Stories become worlds.</h1>
          <p>
            Watch original cinema, enter interactive stories, and build what
            comes next.
          </p>
          <div className="button-row">
            <Link className="button button--primary" href="/explore">
              Explore the catalog <Icon name="arrow" />
            </Link>
            <Link className="button button--secondary" href="#create">
              Start creating
            </Link>
          </div>
        </div>
      </section>
    );
  const meta = [
    title.releaseDate ? new Date(title.releaseDate).getUTCFullYear() : null,
    title.genres[0]?.name,
    durationLabel(title.durationSeconds),
    title.ageRating,
  ]
    .filter(Boolean)
    .join(" · ");
  return (
    <section className="hero" aria-labelledby="featured-title">
      <div className="hero__art" aria-hidden="true">
        <img src={HOME_ARTWORK.hero} alt="" />
      </div>
      <div className="hero__scrim" aria-hidden="true" />
      <div className="hero__content">
        <span className="eyebrow">
          {title.sourceType === "original"
            ? "DANIVIX ORIGINAL"
            : "CREATOR PREMIERE"}
        </span>
        <h1 id="featured-title">{title.title}</h1>
        <p className="hero__synopsis">{title.synopsis}</p>
        <p className="hero__meta">{meta}</p>
        <div className="button-row">
          <Link
            className="button button--primary"
            href={
              title.isPlayable
                ? `/movies/${title.id}/watch`
                : `/movies/${title.id}`
            }
          >
            <Icon name="play" />
            {title.isPlayable ? "Watch now" : "View details"}
          </Link>
          <Link
            className="button button--secondary"
            href={`/movies/${title.id}`}
          >
            <Icon name="film" />
            {title.isInteractive ? "Enter the movie" : "View details"}
          </Link>
          <WatchlistButton movieId={title.id} compact />
        </div>
      </div>
    </section>
  );
}
