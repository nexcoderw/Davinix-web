import Link from "next/link";
import { Icon } from "@/components/icons/Icon";
import type { TextStory } from "@/lib/writing/types";
import { HOME_ARTWORK, homeCardArtwork } from "./homeArtwork";

function storyArtwork(story: TextStory, index: number): string {
  return story.coverUrl || homeCardArtwork(index);
}

export function HomeExperience({ stories }: { stories: TextStory[] }) {
  const featured = stories[0];
  return (
    <main className="home-main">
      <section className="hero story-home-hero">
        <div className="hero__art" aria-hidden="true">
          <img
            src={featured ? storyArtwork(featured, 0) : HOME_ARTWORK.hero}
            alt=""
          />
        </div>
        <div className="hero__scrim" />
        <div className="hero__content">
          <span className="eyebrow">
            {featured ? "NEWEST PUBLISHED STORY" : "STORIES LIVE HERE"}
          </span>
          <h1>{featured?.title ?? "Read beyond the ordinary."}</h1>
          {featured && (
            <p className="hero__meta">
              {[featured.genreName, featured.ownerName]
                .filter(Boolean)
                .join(" · ")}
            </p>
          )}
          <p className="hero__synopsis">
            {featured?.synopsis ??
              "Discover original stories written chapter by chapter by the DANIVIX community."}
          </p>
          <div className="button-row">
            {featured ? (
              <Link
                className="button button--primary"
                href={`/stories/read/${featured.id}`}
              >
                <Icon name="library" /> Read story
              </Link>
            ) : (
              <Link className="button button--primary" href="/stories/new">
                Start the first story <Icon name="arrow" />
              </Link>
            )}
            <Link className="button button--secondary" href="/studio">
              My stories
            </Link>
          </div>
        </div>
      </section>

      <div className="catalog-shell home-catalog" id="catalog">
        {stories.length === 0 ? (
          <section className="status-panel" aria-labelledby="empty-title">
            <span className="status-panel__mark" aria-hidden="true">
              D
            </span>
            <div>
              <span className="eyebrow">RECENT STORIES</span>
              <h2 id="empty-title">The first page is waiting.</h2>
              <p>Published community stories will appear here immediately.</p>
            </div>
            <Link className="button button--secondary" href="/stories/new">
              Start writing
            </Link>
          </section>
        ) : (
          <section
            className="recent-stories"
            id="recent-stories"
            aria-labelledby="recent-stories-title"
          >
            <div className="home-section-heading">
              <div>
                <span className="eyebrow">FRESH FROM THE COMMUNITY</span>
                <h2 id="recent-stories-title">Recent Stories</h2>
              </div>
              <span>{stories.length} published</span>
            </div>
            <div className="story-card-grid">
              {stories.map((story, index) => (
                <Link
                  className="story-home-card"
                  href={`/stories/read/${story.id}`}
                  key={story.id}
                >
                  <span className="story-home-card__art">
                    <img src={storyArtwork(story, index)} alt="" />
                    <span className="story-home-card__badge">Read</span>
                  </span>
                  <span className="story-home-card__copy">
                    <strong>{story.title}</strong>
                    <small>
                      {[story.genreName, story.ownerName]
                        .filter(Boolean)
                        .join(" · ") || "DANIVIX original"}
                    </small>
                    <span>{story.synopsis}</span>
                  </span>
                </Link>
              ))}
            </div>
          </section>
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
              <Icon name="library" />
              <span>
                Write
                <br />
                chapters
              </span>
            </li>
            <li>
              <Icon name="arrow" />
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
