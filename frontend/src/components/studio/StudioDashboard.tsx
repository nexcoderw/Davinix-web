"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { cinematicArtwork } from "@/components/catalog/cinematicArtwork";
import { Icon } from "@/components/icons/Icon";
import { listSourceStories, StudioError } from "@/lib/studio/client";
import type { TextStory } from "@/lib/writing/types";

function updatedLabel(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Recently updated";
  return `Updated ${new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
  }).format(date)}`;
}

export function StudioDashboard() {
  const [stories, setStories] = useState<TextStory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    void listSourceStories()
      .then((items) => active && setStories(items))
      .catch((reason: unknown) => {
        if (!active) return;
        setError(
          reason instanceof StudioError && reason.status === 401
            ? "Your session expired. Sign in again to continue writing."
            : "Your stories could not be loaded. Please try again.",
        );
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="studio-dashboard studio-dashboard--writing">
      <aside className="workspace-sidebar" aria-label="Writing workspace">
        <div>
          <strong>Writing Studio</strong>
          <nav>
            <Link href="/studio" aria-current="page">
              <Icon name="home" /> My stories
            </Link>
            <Link href="/stories/new">
              <Icon name="sparkles" /> New story
            </Link>
            <Link href="/library">
              <Icon name="library" /> Reading library
            </Link>
          </nav>
        </div>
        <section className="workspace-wallet" aria-label="Free publishing">
          <Icon name="sparkles" />
          <div>
            <strong>Free to write</strong>
            <span>No credits or generation fees</span>
          </div>
          <Link className="button button--primary" href="/stories/new">
            Start a story
          </Link>
        </section>
      </aside>

      <div className="studio-dashboard__content">
        <header className="studio-dashboard__heading">
          <div>
            <span className="eyebrow">WRITING STUDIO</span>
            <h1>Write stories worth entering.</h1>
            <p>
              Draft chapters, preview your manuscript, and publish directly to
              readers. Every writing tool here is free.
            </p>
          </div>
          <Link className="button button--primary" href="/stories/new">
            + New story
          </Link>
        </header>

        <section className="studio-promo" aria-labelledby="studio-promo-title">
          <img src={cinematicArtwork(3)} alt="" />
          <div>
            <span className="eyebrow">NO CREDITS REQUIRED</span>
            <h2 id="studio-promo-title">Your next chapter starts here.</h2>
            <p>
              Focus on the words: DANIVIX no longer offers AI video generation
              or charges creation credits.
            </p>
          </div>
        </section>

        {loading ? (
          <div className="studio-status">Opening your writing room…</div>
        ) : null}
        {error ? (
          <div className="studio-status studio-status--error" role="alert">
            <p>{error}</p>
            <button
              className="button button--secondary button--compact"
              type="button"
              onClick={() => {
                setError("");
                setLoading(true);
                void listSourceStories()
                  .then((items) => setStories(items))
                  .catch((reason: unknown) => {
                    setError(
                      reason instanceof StudioError && reason.status === 401
                        ? "Your session expired. Sign in again to continue writing."
                        : "Your stories could not be loaded. Please try again.",
                    );
                  })
                  .finally(() => setLoading(false));
              }}
            >
              Try again
            </button>
          </div>
        ) : null}

        {!loading && !error ? (
          <section
            className="studio-showcase"
            id="stories"
            aria-labelledby="stories-heading"
          >
            <div className="studio-showcase__heading">
              <h2 id="stories-heading">Your stories</h2>
              <Link href="/stories/new">New story →</Link>
            </div>
            {stories.length ? (
              <div className="studio-source-showcase">
                {stories.map((story, index) => (
                  <Link
                    href={
                      story.status === "published"
                        ? `/stories/read/${story.id}`
                        : `/stories/manage/${story.id}`
                    }
                    key={story.id}
                  >
                    <img
                      src={story.coverUrl || cinematicArtwork(index, 2)}
                      alt=""
                    />
                    <div>
                      <strong>{story.title || "Untitled story"}</strong>
                      <span>
                        {story.chapters.length} chapter
                        {story.chapters.length === 1 ? "" : "s"} ·{" "}
                        {story.status}
                      </span>
                      <small>{updatedLabel(story.updatedAt)}</small>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="studio-empty">
                <h3>Your first page is waiting.</h3>
                <p>
                  Create a private draft, add chapters, and publish for free.
                </p>
                <Link className="button button--primary" href="/stories/new">
                  Write your first story
                </Link>
              </div>
            )}
          </section>
        ) : null}
      </div>
    </main>
  );
}
