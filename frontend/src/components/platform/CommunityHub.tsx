"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { cinematicArtwork } from "@/components/catalog/cinematicArtwork";
import { MediaArtwork } from "@/components/catalog/MediaArtwork";
import { Icon } from "@/components/icons/Icon";
import type { TextStory } from "@/lib/writing/types";
import {
  platformRequest,
  PlatformError,
  resultList,
} from "@/lib/platform/client";
import type { CreatorProfile } from "@/lib/platform/types";

export function CommunityHub({ stories }: { stories: TextStory[] }) {
  const [creators, setCreators] = useState<CreatorProfile[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pendingCreatorId, setPendingCreatorId] = useState("");

  const load = useCallback(async (search = "") => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ page_size: "12" });
      if (search.trim()) params.set("search", search.trim());
      setCreators(
        resultList<CreatorProfile>(
          await platformRequest<unknown>(`creators?${params}`),
        ),
      );
    } catch (reason) {
      setError(
        reason instanceof PlatformError
          ? reason.message
          : "Creators could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => void load(), [load]);
  const featured = stories[0] ?? null;

  async function toggleFollow(creator: CreatorProfile) {
    setPendingCreatorId(creator.id);
    setError("");
    try {
      await platformRequest<void>(`creators/${creator.id}/follow`, {
        method: creator.is_following ? "DELETE" : "POST",
        ...(creator.is_following
          ? {}
          : { body: "{}", headers: { "content-type": "application/json" } }),
      });
      setCreators((current) =>
        current.map((item) =>
          item.id === creator.id
            ? {
                ...item,
                is_following: !creator.is_following,
                follower_count: Math.max(
                  0,
                  item.follower_count + (creator.is_following ? -1 : 1),
                ),
              }
            : item,
        ),
      );
    } catch (reason) {
      setError(
        reason instanceof PlatformError
          ? reason.message
          : "Follow status could not be changed.",
      );
    } finally {
      setPendingCreatorId("");
    }
  }

  return (
    <main className="community-page">
      <aside className="community-sidebar" aria-label="Community navigation">
        <nav>
          <Link href="/community" aria-current="page">
            <Icon name="home" /> For you
          </Link>
          <Link href="/creators">
            <Icon name="user" /> Members
          </Link>
          <Link href="/notifications">
            <Icon name="bell" /> Notifications
          </Link>
        </nav>
        <div className="community-topics">
          <strong>Explore</strong>
          <Link href="/#recent-stories"># Fantasy</Link>
          <Link href="/#recent-stories"># New stories</Link>
          <Link href="/studio"># Writers</Link>
        </div>
      </aside>

      <div className="community-feed">
        <header>
          <h1>Stories bring us together.</h1>
          <p>
            Discover writers, follow readers, discuss stories, and create
            something extraordinary.
          </p>
        </header>
        <form
          className="community-search"
          onSubmit={(event) => {
            event.preventDefault();
            void load(query);
          }}
        >
          <Icon name="search" />
          <label className="sr-only" htmlFor="community-search">
            Search members
          </label>
          <input
            id="community-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search writers and readers…"
          />
          <button className="button button--primary" type="submit">
            Search
          </button>
        </form>
        <nav className="community-tabs" aria-label="Community views">
          <Link href="/community" aria-current="page">
            For You
          </Link>
          <Link href="/creators">Members</Link>
        </nav>

        {featured ? (
          <article className="community-featured">
            <div className="community-featured__heading">
              <span className="eyebrow">FEATURED STORY</span>
              <Link href={`/stories/read/${featured.id}`}>Read story</Link>
            </div>
            <p>{featured.synopsis}</p>
            <Link
              className="community-featured__art"
              href={`/stories/read/${featured.id}`}
              aria-label={`View ${featured.title}`}
            >
              <img src={cinematicArtwork(0)} alt="" />
              <span>
                <Icon name="library" />
              </span>
              <strong>{featured.title}</strong>
            </Link>
            <div className="community-featured__meta">
              <span>{featured.genreName || "DANIVIX Original"}</span>
              <span>{featured.ownerName || "DANIVIX"}</span>
            </div>
          </article>
        ) : (
          <div className="platform-empty">
            Published community stories will appear here.
          </div>
        )}

        {stories.slice(1, 4).map((story, index) => (
          <article className="community-film-card" key={story.id}>
            <img src={cinematicArtwork(index, 1)} alt="" />
            <div>
              <span className="eyebrow">COMMUNITY STORY</span>
              <h2>{story.title}</h2>
              <p>{story.synopsis}</p>
              <Link href={`/stories/read/${story.id}`}>Read story</Link>
            </div>
          </article>
        ))}
      </div>

      <aside className="community-rail" aria-label="Community recommendations">
        <section>
          <div className="community-rail__heading">
            <h2>Members to Follow</h2>
            <Link href="/creators">View all →</Link>
          </div>
          {loading ? (
            <div className="platform-state">Loading creators…</div>
          ) : null}
          {error ? (
            <div className="platform-state platform-state--error" role="alert">
              {error}
            </div>
          ) : null}
          <div className="community-creator-list">
            {creators.slice(0, 4).map((creator) => (
              <div key={creator.id}>
                <Link href={`/creators/${creator.id}`}>
                  <MediaArtwork
                    src={creator.avatar_url}
                    alt={creator.display_name || creator.username}
                  />
                  <span>
                    <strong>{creator.display_name || creator.username}</strong>
                    <small>@{creator.username}</small>
                  </span>
                </Link>
                <button
                  className="button button--primary button--compact"
                  type="button"
                  disabled={pendingCreatorId === creator.id}
                  onClick={() => void toggleFollow(creator)}
                >
                  {pendingCreatorId === creator.id
                    ? "Saving…"
                    : creator.is_following
                      ? "Following"
                      : "Follow"}
                </button>
              </div>
            ))}
          </div>
        </section>
        <section className="community-discover">
          <span className="eyebrow">DISCOVER</span>
          <img src={cinematicArtwork(1)} alt="" />
          <h2>Find your next world</h2>
          <p>Explore published stories from the DANIVIX community.</p>
          <Link className="button button--primary" href="/#recent-stories">
            Explore stories
          </Link>
        </section>
        <Link className="community-guidelines" href="/creators">
          <Icon name="bookmark" />
          <span>
            <strong>Community Guidelines</strong>
            <small>Keep DANIVIX creative, supportive, and inspiring.</small>
          </span>
          <Icon name="arrow" />
        </Link>
      </aside>
    </main>
  );
}
