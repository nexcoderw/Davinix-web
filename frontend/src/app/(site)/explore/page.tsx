import Link from "next/link";
import { ContentRow } from "@/components/catalog/ContentRow";
import { CatalogGrid } from "@/components/catalog/CatalogGrid";
import { EmptyState } from "@/components/states/EmptyState";
import { HomeErrorState } from "@/components/states/HomeErrorState";
import { CatalogError, getExploreCatalog } from "@/lib/catalog/api";

export const dynamic = "force-dynamic";

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<{ genre?: string; type?: string }>;
}) {
  const params = await searchParams;
  try {
    const catalog = await getExploreCatalog({
      genre: params.genre,
      contentType: params.type,
    });
    const empty =
      !catalog.featured.length &&
      !catalog.recommended.length &&
      !catalog.recent.length;
    return (
      <main className="page-main">
        <header className="page-hero page-hero--compact">
          <span className="eyebrow">DISCOVER DANIVIX</span>
          <h1>Explore new worlds.</h1>
          <p>
            Published films, series, and interactive journeys—directly from the
            catalog.
          </p>
        </header>
        <div className="catalog-shell">
          <nav className="filter-bar" aria-label="Catalog filters">
            <Link
              href="/explore"
              aria-current={!params.genre && !params.type ? "page" : undefined}
            >
              All
            </Link>
            <Link
              href="/explore?type=movie"
              aria-current={params.type === "movie" ? "page" : undefined}
            >
              Movies
            </Link>
            <Link
              href="/explore?type=series"
              aria-current={params.type === "series" ? "page" : undefined}
            >
              Series
            </Link>
            {catalog.genres.map((genre) => (
              <Link
                key={genre.id}
                href={`/explore?${new URLSearchParams({ genre: genre.slug })}`}
                aria-current={params.genre === genre.slug ? "page" : undefined}
              >
                {genre.name}
              </Link>
            ))}
          </nav>
          {empty ? (
            <EmptyState />
          ) : (
            <>
              <ContentRow
                id="featured"
                eyebrow="CURATED PREMIERES"
                title="Featured"
                items={catalog.featured}
              />
              <ContentRow
                id="recommended"
                eyebrow="SELECTED FOR THE MOMENT"
                title="Recommended"
                items={catalog.recommended}
              />
              {catalog.stories.length > 0 && (
                <section
                  className="content-section"
                  aria-labelledby="interactive-heading"
                >
                  <div className="section-heading">
                    <div>
                      <span className="eyebrow">YOUR CHOICES MATTER</span>
                      <h2 id="interactive-heading">Interactive stories</h2>
                    </div>
                  </div>
                  <CatalogGrid items={catalog.stories} />
                </section>
              )}
              <ContentRow
                id="recent-explore"
                eyebrow="NEWLY PUBLISHED"
                title="Recent releases"
                items={catalog.recent}
              />
            </>
          )}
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
