import type { CatalogTitle } from "@/lib/catalog/types";
import { MovieCard } from "./MovieCard";

export function ContentRow({
  id,
  title,
  eyebrow,
  items,
}: {
  id: string;
  title: string;
  eyebrow: string;
  items: CatalogTitle[];
}) {
  if (!items.length) return null;
  return (
    <section className="content-section" aria-labelledby={`${id}-title`}>
      <div className="section-heading">
        <div>
          <span className="eyebrow">{eyebrow}</span>
          <h2 id={`${id}-title`}>{title}</h2>
        </div>
        <span className="section-count" aria-label={`${items.length} titles`}>
          {items.length}
        </span>
      </div>
      <div className="content-row">
        {items.map((item) => (
          <MovieCard key={item.id} title={item} />
        ))}
      </div>
    </section>
  );
}
