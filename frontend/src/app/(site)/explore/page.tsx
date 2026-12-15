import Link from "next/link";
import { CatalogGrid } from "@/components/catalog/CatalogGrid";
import { ExploreSidebar } from "@/components/catalog/ExploreSidebar";
import { CINEMATIC_ARTWORK } from "@/components/catalog/cinematicArtwork";
import { EmptyState } from "@/components/states/EmptyState";
import { HomeErrorState } from "@/components/states/HomeErrorState";
import { CatalogError, getExploreCatalog } from "@/lib/catalog/api";
import type { CatalogTitle } from "@/lib/catalog/types";
import { StoryGrid } from "@/components/writing/StoryCard";
import { getPublicTextStories } from "@/lib/writing/api";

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
    const [catalog, textStories] = await Promise.all([
      getExploreCatalog({
        genre: params.genre,
        contentType: params.type,
      }),
      getPublicTextStories().catch(() => []),
    ]);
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
          {textStories.length ? (
            <section
              className="browse-stories"
              aria-labelledby="browse-stories-title"
            >
              <div className="section-heading">
                <div>
                  <span className="eyebrow">FROM THE COMMUNITY</span>
                  <h2 id="browse-stories-title">Published stories</h2>
                </div>
                <Link className="text-button" href="/#recent-stories">
                  View all
                </Link>
              </div>
              <StoryGrid
                stories={textStories.slice(0, 8)}
                label="Published community stories"
              />
            </section>
          ) : null}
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
