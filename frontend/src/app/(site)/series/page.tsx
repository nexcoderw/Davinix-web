import { DiscoveryExperience } from "@/components/catalog/DiscoveryExperience";
import { HomeErrorState } from "@/components/states/HomeErrorState";
import { CatalogError, getDiscoveryCatalog } from "@/lib/catalog/api";

export const dynamic = "force-dynamic";

export default async function SeriesPage({
  searchParams,
}: {
  searchParams: Promise<{ genre?: string; ordering?: string }>;
}) {
  const filters = await searchParams;
  try {
    return (
      <DiscoveryExperience
        contentType="series"
        catalog={await getDiscoveryCatalog("series", filters)}
        selectedGenre={filters.genre}
      />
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
