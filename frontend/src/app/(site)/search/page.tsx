import Link from "next/link";
import { CatalogGrid } from "@/components/catalog/CatalogGrid";
import { SearchForm } from "@/components/search/SearchForm";
import { CatalogError, searchCatalog } from "@/lib/catalog/api";
import type { CatalogTitle } from "@/lib/catalog/types";

export const dynamic = "force-dynamic";

function searchHref(query: string, type: string): string {
  const params = new URLSearchParams({ q: query });
  if (type) params.set("type", type);
  return `/search?${params}`;
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; type?: string; sort?: string }>;
}) {
  const { q = "", type = "movies", sort = "relevance" } = await searchParams;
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

  const movies = results.filter((item) => item.contentType === "movie");
  const series = results.filter((item) => item.contentType === "series");
  const visible = type === "series" ? series : movies;
  const sorted = [...visible].sort((left, right) => {
    if (sort === "newest")
      return (right.releaseDate ?? "").localeCompare(left.releaseDate ?? "");
    if (sort === "title") return left.title.localeCompare(right.title);
    return 0;
  });

  return (
    <main className="search-showcase">
      <header className="search-showcase__header">
        <h1>{query ? `Search results for “${query}”` : "Search DANIVIX"}</h1>
        <p>
          {query ? `${results.length} results found` : "Find your next story."}
        </p>
        {!query ? <SearchForm initialQuery={query} /> : null}
      </header>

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
      ) : query ? (
        <>
          <div className="search-showcase__toolbar">
            <nav aria-label="Search result types">
              <Link
                href={searchHref(query, "movies")}
                aria-current={type !== "series" ? "page" : undefined}
              >
                Movies ({movies.length})
              </Link>
              <Link
                href={searchHref(query, "series")}
                aria-current={type === "series" ? "page" : undefined}
              >
                Series ({series.length})
              </Link>
              <Link href={`/creators?${new URLSearchParams({ q: query })}`}>
                Creators
              </Link>
            </nav>
            <form action="/search" className="search-sort">
              <input type="hidden" name="q" value={query} />
              <input type="hidden" name="type" value={type} />
              <label>
                <span>Sort by</span>
                <select name="sort" defaultValue={sort}>
                  <option value="relevance">Relevance</option>
                  <option value="newest">Newest</option>
                  <option value="title">Title</option>
                </select>
              </label>
              <button type="submit">Apply</button>
            </form>
          </div>
          {sorted.length ? (
            <CatalogGrid
              items={sorted}
              artworkOffset={type === "series" ? 1 : 0}
            />
          ) : (
            <section className="status-panel">
              <span className="status-panel__mark">0</span>
              <div>
                <h2>No {type === "series" ? "series" : "movies"} found.</h2>
                <p>Try another category or search phrase.</p>
              </div>
            </section>
          )}
        </>
      ) : null}
    </main>
  );
}
