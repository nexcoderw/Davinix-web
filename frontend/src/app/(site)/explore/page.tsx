import Link from "next/link";
import { CatalogGrid } from "@/components/catalog/CatalogGrid";
import { ExploreSidebar } from "@/components/catalog/ExploreSidebar";
import { CINEMATIC_ARTWORK } from "@/components/catalog/cinematicArtwork";
import { EmptyState } from "@/components/states/EmptyState";
import { HomeErrorState } from "@/components/states/HomeErrorState";
import { CatalogError, getExploreCatalog } from "@/lib/catalog/api";
import type { CatalogTitle } from "@/lib/catalog/types";

export const dynamic = "force-dynamic";

function uniqueTitles(groups: CatalogTitle[][]): CatalogTitle[] {
  const seen = new Set<string>();
  return groups.flat().filter((title) => {
    if (seen.has(title.id)) return false;
    seen.add(title.id);
    return true;
  });
}

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<{ genre?: string; type?: string; sort?: string }>;
}) {
  const params = await searchParams;
  try {
    const catalog = await getExploreCatalog({
      genre: params.genre,
      contentType: params.type,
    });
    const ordered =
      params.sort === "new"
        ? [catalog.recent, catalog.featured, catalog.recommended]
        : params.sort === "top"
          ? [catalog.featured, catalog.recommended, catalog.recent]
          : [catalog.recommended, catalog.featured, catalog.recent];
    const titles = uniqueTitles(ordered);

    return (
      <main className="browse-page">
        <ExploreSidebar genres={catalog.genres} selectedGenre={params.genre} />
        <div className="browse-main">
          <section className="browse-hero" aria-labelledby="browse-title">
            <img src={CINEMATIC_ARTWORK[1]} alt="" />
            <div className="browse-hero__shade" aria-hidden="true" />
            <div>
              <h2 id="browse-title">Discover Extraordinary Stories</h2>
              <p>African imagination. Global audiences.</p>
            </div>
            <Link className="browse-filter-button" href="#browse-titles">
              Filters
            </Link>
          </section>

          <nav className="browse-chips" aria-label="Browse genres">
            <Link
              href="/explore"
              aria-current={!params.genre ? "page" : undefined}
            >
              All
            </Link>
            {catalog.genres.slice(0, 9).map((genre) => (
              <Link
                key={genre.id}
                href={`/explore?${new URLSearchParams({ genre: genre.slug })}`}
                aria-current={params.genre === genre.slug ? "page" : undefined}
              >
                {genre.name}
              </Link>
            ))}
          </nav>

          <section id="browse-titles" aria-label="Explore titles">
            {titles.length ? (
              <CatalogGrid items={titles.slice(0, 20)} />
            ) : (
              <EmptyState />
            )}
          </section>
        </div>
      </main>
    );
  } catch (error) {
    return (
      <main className="page-main">
        <div className="catalog-shell catalog-shell--state">
          <HomeErrorState
            offline={error instanceof CatalogError && error.kind === "offline"}
          />
        </div>
      </main>
    );
  }
}
