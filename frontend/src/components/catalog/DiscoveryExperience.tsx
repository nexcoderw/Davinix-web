import Link from "next/link";
import type { CatalogTitle, DiscoveryCatalog } from "@/lib/catalog/types";
import { ContinueWatchingRow } from "@/components/home/ContinueWatchingRow";
import { EmptyState } from "@/components/states/EmptyState";
import { DiscoveryFilters } from "./DiscoveryFilters";
import { DiscoveryHero } from "./DiscoveryHero";
import { DiscoveryRow } from "./DiscoveryRow";

export function DiscoveryExperience({
  contentType,
  catalog,
  selectedGenre,
}: {
  contentType: CatalogTitle["contentType"];
  catalog: DiscoveryCatalog;
  selectedGenre?: string;
}) {
  const isMovies = contentType === "movie";
  const empty =
    !catalog.featured && !catalog.trending.length && !catalog.recent.length;
  return (
    <main className={`discovery-page discovery-page--${contentType}`}>
      <DiscoveryHero contentType={contentType} title={catalog.featured} />
      <div className="discovery-shell">
        <header className="discovery-toolbar">
          <h2>{isMovies ? "Discover Movies" : "Find Your Next Series"}</h2>
          {isMovies ? (
            <DiscoveryFilters genres={catalog.genres} />
          ) : (
            <nav className="discovery-genres" aria-label="Series genres">
              <Link
                href="/series"
                aria-current={!selectedGenre ? "page" : undefined}
              >
                All
              </Link>
              {catalog.genres.slice(0, 5).map((genre) => (
                <Link
                  key={genre.id}
                  href={`/series?${new URLSearchParams({ genre: genre.slug })}`}
                  aria-current={
                    selectedGenre === genre.slug ? "page" : undefined
                  }
                >
                  {genre.name}
                </Link>
              ))}
            </nav>
          )}
        </header>
        {empty ? (
          <EmptyState />
        ) : isMovies ? (
          <>
            <DiscoveryRow
              id="trending-movies"
              title="Trending Movies"
              items={catalog.trending}
            />
            <DiscoveryRow
              id="new-movie-releases"
              title="New Releases"
              items={catalog.recent}
              variant="landscape"
              artworkOffset={2}
            />
          </>
        ) : (
          <>
            <ContinueWatchingRow contentType="series" />
            <DiscoveryRow
              id="popular-series"
              title="Popular Series"
              items={catalog.trending}
              artworkOffset={2}
            />
            <DiscoveryRow
              id="new-series"
              title="New Releases"
              items={catalog.recent}
              variant="landscape"
            />
          </>
        )}
      </div>
    </main>
  );
}
