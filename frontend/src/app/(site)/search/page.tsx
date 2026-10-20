import { CatalogGrid } from "@/components/catalog/CatalogGrid";
import { SearchForm } from "@/components/search/SearchForm";
import { CatalogError, searchCatalog } from "@/lib/catalog/api";
import type { CatalogTitle } from "@/lib/catalog/types";

export const dynamic = "force-dynamic";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const query = typeof q === "string" ? q.trim().slice(0, 120) : "";
  let results: CatalogTitle[] = [];
  let error: CatalogError | null = null;
  if (query) {
    try {
      results = await searchCatalog(query);
    } catch (caught) {
      error =
        caught instanceof CatalogError ? caught : new CatalogError("service");
    }
  }
  return (
    <main className="page-main">
      <header className="page-hero page-hero--compact">
        <span className="eyebrow">SEARCH THE CATALOG</span>
        <h1>Find your next story.</h1>
        <SearchForm initialQuery={query} />
      </header>
      <div className="catalog-shell search-results">
        {error ? (
          <section className="status-panel status-panel--error" role="alert">
            <span className="status-panel__mark">!</span>
            <div>
              <h2>Search is unavailable.</h2>
              <p>
                {error.kind === "offline"
                  ? "Reconnect and try again."
                  : "The catalog could not answer this search."}
              </p>
            </div>
          </section>
        ) : !query ? (
          <section className="status-panel">
            <span className="status-panel__mark">⌕</span>
            <div>
              <h2>Search by title.</h2>
              <p>Enter a movie, series, or published interactive title.</p>
            </div>
          </section>
        ) : results.length ? (
          <section aria-labelledby="results-heading">
            <div className="section-heading">
              <div>
                <span className="eyebrow">{results.length} RESULTS</span>
                <h2 id="results-heading">Matches for “{query}”</h2>
              </div>
            </div>
            <CatalogGrid items={results} />
          </section>
        ) : (
          <section className="status-panel">
            <span className="status-panel__mark">0</span>
            <div>
              <h2>No titles found.</h2>
              <p>Try a different title or browse Explore.</p>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
