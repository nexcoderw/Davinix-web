import { HomeExperience } from "@/components/home/HomeExperience";
import { HomeErrorState } from "@/components/states/HomeErrorState";
import { CatalogError, getHomeCatalog } from "@/lib/catalog/api";

// Catalog availability must be evaluated per request rather than frozen into the build.
export const dynamic = "force-dynamic";

export default async function HomePage() {
  try {
    return <HomeExperience catalog={await getHomeCatalog()} />;
  } catch (error) {
    return (
      <main className="home-main">
        <div className="catalog-shell catalog-shell--state">
          <HomeErrorState
            offline={error instanceof CatalogError && error.kind === "offline"}
          />
        </div>
      </main>
    );
  }
}
