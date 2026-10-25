import Link from "next/link";
import type { CatalogTitle } from "@/lib/catalog/types";
import { homeCardArtwork } from "@/components/home/homeArtwork";
import { MovieCard } from "./MovieCard";

export function ContentRow({
  id,
  title,
  eyebrow,
  items,
  viewAllHref,
  homeStyle = false,
}: {
  id: string;
  title: string;
  eyebrow: string;
  items: CatalogTitle[];
  viewAllHref?: string;
  homeStyle?: boolean;
}) {
  if (!items.length) return null;
  return (
    <section
      className={`content-section${homeStyle ? " content-section--home" : ""}`}
      aria-labelledby={`${id}-title`}
    >
      <div className={homeStyle ? "home-section-heading" : "section-heading"}>
        <div>
          {eyebrow ? <span className="eyebrow">{eyebrow}</span> : null}
          <h2 id={`${id}-title`}>
            {title} {homeStyle ? <span aria-hidden="true">›</span> : null}
          </h2>
        </div>
        {viewAllHref ? (
          <Link href={viewAllHref}>View all</Link>
        ) : (
          <span className="section-count" aria-label={`${items.length} titles`}>
            {items.length}
          </span>
        )}
      </div>
      <div className="content-row">
        {items.map((item, index) => (
          <MovieCard
            key={item.id}
            title={item}
            artworkOverride={homeStyle ? homeCardArtwork(index, 1) : undefined}
          />
        ))}
      </div>
    </section>
  );
}
