import Link from "next/link";
import type { CatalogTitle } from "@/lib/catalog/types";
import { MediaArtwork } from "./MediaArtwork";

function metadata(title: CatalogTitle): string {
  const year = title.releaseDate
    ? new Date(title.releaseDate).getUTCFullYear().toString()
    : "Coming soon";
  return [
    year,
    title.genres[0]?.name,
    title.contentType === "series" ? "Series" : null,
  ]
    .filter(Boolean)
    .join(" · ");
}

export function MovieCard({
  title,
  artworkOverride,
  variant = "poster",
}: {
  title: CatalogTitle;
  artworkOverride?: string;
  variant?: "poster" | "landscape";
}) {
  return (
    <Link
      className={`movie-card movie-card--${variant}`}
      href={`/movies/${title.id}`}
    >
      <div className="movie-card__art">
        {artworkOverride ? (
          <img src={artworkOverride} alt={title.title} />
        ) : (
          <MediaArtwork src={title.posterUrl} alt={title.title} />
        )}
        <div className="movie-card__badges">
          {title.sourceType === "original" && <span>Original</span>}
          {title.isInteractive && <span>Interactive</span>}
        </div>
      </div>
      <div className="movie-card__copy">
        <h3>{title.title}</h3>
        <p>{metadata(title)}</p>
      </div>
    </Link>
  );
}
