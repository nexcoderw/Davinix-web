import Link from "next/link";
import type { HomeCatalog } from "@/lib/catalog/types";
import { ContentRow } from "@/components/catalog/ContentRow";
import { EmptyState } from "@/components/states/EmptyState";
import { Hero } from "./Hero";
import { ContinueWatchingRow } from "./ContinueWatchingRow";
import { Icon } from "@/components/icons/Icon";
import { HOME_ARTWORK } from "./homeArtwork";

export function HomeExperience({ catalog }: { catalog: HomeCatalog }) {
  const empty =
    !catalog.featured && !catalog.trending.length && !catalog.recent.length;
  return (
    <main className="home-main">
      <Hero title={catalog.featured} />
      <div className="catalog-shell home-catalog" id="catalog">
        {empty ? (
          <EmptyState />
        ) : (
          <>
            <ContinueWatchingRow />
            <ContentRow
              id="trending"
              eyebrow=""
              title="Trending Now"
              items={catalog.trending}
              viewAllHref="/explore"
              homeStyle
            />
          </>
        )}
        <section className="home-studio-banner" id="create">
          <div className="home-studio-banner__art" aria-hidden="true">
            <img src={HOME_ARTWORK.studio} alt="" />
          </div>
          <div className="home-studio-banner__copy">
            <span className="eyebrow">DANIVIX WRITING STUDIO</span>
            <h2>Your imagination. Your next story.</h2>
            <p>
              Write chapter by chapter and publish for readers when your story
              is ready. Creating and publishing stories is free.
            </p>
          </div>
          <ul className="home-studio-features" aria-label="Studio capabilities">
            <li>
              <Icon name="sparkles" />
              <span>
                Start
                <br />a draft
              </span>
            </li>
            <li>
              <Icon name="user" />
              <span>
                Shape
                <br />
                characters
              </span>
            </li>
            <li>
              <Icon name="film" />
              <span>
                Write
                <br />
                chapters
              </span>
            </li>
            <li>
              <Icon name="play" />
              <span>
                Publish
                <br />
                for free
              </span>
            </li>
          </ul>
          <Link className="button button--primary" href="/stories/new">
            Start writing <Icon name="arrow" />
          </Link>
        </section>
      </div>
    </main>
  );
}
