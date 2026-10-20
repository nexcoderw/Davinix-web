import type { CatalogTitle } from "@/lib/catalog/types";
import { MovieCard } from "./MovieCard";

export function CatalogGrid({ items }: { items: CatalogTitle[] }) {
  return (
    <div className="catalog-grid">
      {items.map((title) => (
        <MovieCard key={title.id} title={title} />
      ))}
    </div>
  );
}
