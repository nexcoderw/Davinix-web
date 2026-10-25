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
            <span className="eyebrow">DANIVIX AI STUDIO</span>
            <h2>Your imagination. Your next movie.</h2>
            <p>
              Shape scripts, characters, and scenes in one cinematic workspace.
            </p>
          </div>
          <ul className="home-studio-features" aria-label="Studio capabilities">
            <li>
              <Icon name="sparkles" />
              <span>
                Write
                <br />
                scripts
              </span>
            </li>
            <li>
              <Icon name="user" />
              <span>
                Build
                <br />
                characters
              </span>
            </li>
            <li>
              <Icon name="film" />
              <span>
                Arrange
                <br />
                scenes
              </span>
            </li>
            <li>
              <Icon name="play" />
              <span>
                Preview
                <br />
                projects
              </span>
            </li>
          </ul>
          <Link className="button button--primary" href="/studio">
            Open AI Studio <Icon name="arrow" />
          </Link>
        </section>
      </div>
    </main>
  );
}
