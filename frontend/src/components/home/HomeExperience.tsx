import Link from "next/link";
import type { HomeCatalog } from "@/lib/catalog/types";
import { ContentRow } from "@/components/catalog/ContentRow";
import { EmptyState } from "@/components/states/EmptyState";
import { Hero } from "./Hero";
import { Icon } from "@/components/icons/Icon";

export function HomeExperience({ catalog }: { catalog: HomeCatalog }) {
  const empty =
    !catalog.featured && !catalog.trending.length && !catalog.recent.length;
  return (
    <main className="home-main">
      <Hero title={catalog.featured} />
      <div className="catalog-shell" id="catalog">
        {empty ? (
          <EmptyState />
        ) : (
          <>
            <ContentRow
              id="trending"
              eyebrow="WHAT PEOPLE ARE WATCHING"
              title="Trending now"
              items={catalog.trending}
            />
            <ContentRow
              id="recent"
              eyebrow="FRESH FROM THE SCREEN"
              title="New releases"
              items={catalog.recent}
            />
          </>
        )}
        <section className="creator-cta" id="create">
          <div>
            <span className="eyebrow">FOR STORYTELLERS</span>
            <h2>Your next world starts with one idea.</h2>
            <p>
              Enter the creator space to begin shaping an original story.
              Creation tools arrive in a later phase.
            </p>
          </div>
          <Link className="button button--primary" href="/account">
            Enter creator space <Icon name="arrow" />
          </Link>
        </section>
      </div>
    </main>
  );
}
