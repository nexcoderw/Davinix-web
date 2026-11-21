import { HomeExperience } from "@/components/home/HomeExperience";
import { HomeErrorState } from "@/components/states/HomeErrorState";
import { CatalogError } from "@/lib/catalog/api";
import { getPublicTextStories } from "@/lib/writing/api";

// Catalog availability must be evaluated per request rather than frozen into the build.
export const dynamic = "force-dynamic";

export default async function HomePage() {
  try {
    return <HomeExperience stories={await getPublicTextStories()} />;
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
