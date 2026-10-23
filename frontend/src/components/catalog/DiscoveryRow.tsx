import Link from "next/link";
import type { CatalogTitle } from "@/lib/catalog/types";
import { cinematicArtwork } from "./cinematicArtwork";
import { MovieCard } from "./MovieCard";

export function DiscoveryRow({
  id,
  title,
  items,
  variant = "poster",
  artworkOffset = 0,
}: {
  id: string;
  title: string;
  items: CatalogTitle[];
  variant?: "poster" | "landscape";
  artworkOffset?: number;
}) {
  if (!items.length) return null;
  return (
    <section className="discovery-row" aria-labelledby={`${id}-title`}>
      <div className="discovery-row__heading">
        <h2 id={`${id}-title`}>{title}</h2>
        <Link href="/explore">
          See all <span aria-hidden="true">→</span>
        </Link>
      </div>
      <div className={`discovery-row__cards discovery-row__cards--${variant}`}>
        {items.map((item, index) => (
          <MovieCard
            key={item.id}
            title={item}
            artworkOverride={cinematicArtwork(index, artworkOffset)}
            variant={variant}
          />
        ))}
      </div>
    </section>
  );
}
