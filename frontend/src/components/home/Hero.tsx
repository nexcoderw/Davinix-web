import Link from "next/link";
import type { CatalogTitle } from "@/lib/catalog/types";
import { Icon } from "@/components/icons/Icon";
import { MediaArtwork } from "@/components/catalog/MediaArtwork";

export function Hero({ title }: { title: CatalogTitle | null }) {
  if (!title)
    return (
      <section className="hero hero--brand">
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
    title.ageRating,
  ]
    .filter(Boolean)
    .join(" · ");
  return (
    <section className="hero" aria-labelledby="featured-title">
      <div className="hero__art" aria-hidden="true">
        <MediaArtwork src={title.backdropUrl || title.posterUrl} alt="" />
      </div>
      <div className="hero__scrim" aria-hidden="true" />
      <div className="hero__content">
        <span className="eyebrow">
          FEATURED{" "}
          {title.sourceType === "original"
            ? "DANIVIX ORIGINAL"
            : "CREATOR PREMIERE"}
        </span>
        <h1 id="featured-title">{title.title}</h1>
        <p className="hero__meta">{meta}</p>
        <p className="hero__synopsis">{title.synopsis}</p>
        <div className="button-row">
          <Link className="button button--primary" href={`/movies/${title.id}`}>
            <Icon name="play" />
            View details
          </Link>
          {title.isInteractive && (
            <span className="hero__label">Interactive story</span>
          )}
        </div>
      </div>
    </section>
  );
}
