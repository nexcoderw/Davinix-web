import Link from "next/link";
import { Icon } from "@/components/icons/Icon";
import type { CatalogTitle } from "@/lib/catalog/types";
import { DISCOVERY_HERO_ARTWORK } from "./cinematicArtwork";

function durationLabel(seconds: number | null): string | null {
  if (!seconds) return null;
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.round((seconds % 3600) / 60);
  return hours ? `${hours}h ${minutes}m` : `${minutes}m`;
}

export function DiscoveryHero({
  contentType,
  title,
}: {
  contentType: CatalogTitle["contentType"];
  title: CatalogTitle | null;
}) {
  const heading =
    title?.title ?? (contentType === "movie" ? "Movies" : "Series");
  const description =
    title?.synopsis ||
    (contentType === "movie"
      ? "Discover cinematic worlds, unforgettable characters, and original films."
      : "Find your next season and follow every story from the beginning.");
  const meta = title
    ? [
        title.releaseDate ? new Date(title.releaseDate).getUTCFullYear() : null,
        title.genres[0]?.name,
        durationLabel(title.durationSeconds),
      ]
        .filter(Boolean)
        .join(" · ")
    : null;

  return (
    <section className="discovery-hero" aria-labelledby="discovery-hero-title">
      <img
        className="discovery-hero__image"
        src={DISCOVERY_HERO_ARTWORK[contentType]}
        alt=""
      />
      <div className="discovery-hero__shade" aria-hidden="true" />
      <div className="discovery-hero__content">
        <span className="eyebrow">
          {contentType === "movie" ? "DANIVIX ORIGINAL FILM" : "NEW SEASON"}
        </span>
        <h1 id="discovery-hero-title">{heading}</h1>
        {meta ? <p className="discovery-hero__meta">{meta}</p> : null}
        <p className="discovery-hero__description">{description}</p>
        <div className="button-row">
          <Link
            className="button button--primary"
            href={
              title
                ? `/movies/${title.id}${title.isPlayable ? "/watch" : ""}`
                : "/explore"
            }
          >
            <Icon name="play" />
            {title?.isPlayable ? "Watch now" : "Explore"}
          </Link>
          {title ? (
            <Link
              className="button button--secondary"
              href={`/movies/${title.id}`}
            >
              {contentType === "movie" ? "More info" : "View series"}
            </Link>
          ) : null}
        </div>
      </div>
      <div className="discovery-hero__pager" aria-hidden="true">
        <span className="is-active" />
        <span />
        <span />
      </div>
    </section>
  );
}
