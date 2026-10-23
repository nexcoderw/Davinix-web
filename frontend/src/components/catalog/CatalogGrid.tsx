import type { CatalogTitle } from "@/lib/catalog/types";
import { cinematicArtwork } from "./cinematicArtwork";
import { MovieCard } from "./MovieCard";

export function CatalogGrid({
  items,
  artworkOffset = 0,
}: {
  items: CatalogTitle[];
  artworkOffset?: number;
}) {
  return (
    <div className="catalog-grid">
      {items.map((title, index) => (
        <MovieCard
          key={title.id}
          title={title}
          artworkOverride={
            title.posterUrl || cinematicArtwork(index, artworkOffset)
          }
        />
      ))}
    </div>
  );
}
