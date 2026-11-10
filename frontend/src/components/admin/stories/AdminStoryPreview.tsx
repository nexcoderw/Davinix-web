"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getAdminStory, type AdminStory } from "@/lib/admin/stories";

export function AdminStoryPreview({ storyId }: { storyId: string }) {
  const [story, setStory] = useState<AdminStory | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getAdminStory(storyId)
      .then((value) => active && setStory(value))
      .catch(
        (reason: unknown) =>
          active &&
          setError(
            reason instanceof Error ? reason.message : "Preview unavailable.",
          ),
      );
    return () => {
      active = false;
    };
  }, [storyId]);

  if (error)
    return (
      <main className="admin-content">
        <section className="admin-state admin-state--error" role="alert">
          <span>PREVIEW</span>
          <h1>This story could not be previewed.</h1>
          <p>{error}</p>
          <Link className="button button--secondary" href="/admin/stories">
            Back to stories
          </Link>
        </section>
      </main>
    );
  if (!story)
    return (
      <main className="admin-content">
        <section className="admin-preview-loading" aria-busy="true">
          <div />
          <div />
        </section>
      </main>
    );

  return (
    <main className="admin-content admin-story-preview-page">
      <header className="admin-preview-toolbar">
        <div>
          <Link href="/admin/stories">← Story library</Link>
          <span>EDITORIAL PREVIEW · {story.status}</span>
        </div>
        <Link
          className="button button--primary"
          href={`/admin/stories/${story.id}/edit`}
        >
          Edit story
        </Link>
      </header>
      <article className="admin-story-preview">
        <section className="admin-story-preview__hero">
          <div className="admin-story-preview__cover">
            {story.cover_image_url ? (
              <img src={story.cover_image_url} alt={`${story.title} cover`} />
            ) : (
              <span>{story.title.slice(0, 1)}</span>
            )}
          </div>
          <div>
            <span className="admin-story-preview__eyebrow">
              {story.genre_name || "Unassigned genre"} ·{" "}
              {story.story_type.replaceAll("_", " ")}
            </span>
            <h1>{story.title}</h1>
            <p>
              {story.short_description ||
                "No short description has been added."}
            </p>
            <dl>
              <div>
                <dt>Author</dt>
                <dd>{story.author_name}</dd>
              </div>
              <div>
                <dt>Language</dt>
                <dd>{story.language}</dd>
              </div>
              <div>
                <dt>Rating</dt>
                <dd>{story.age_rating}</dd>
              </div>
              <div>
                <dt>Episodes</dt>
                <dd>{story.episode_count}</dd>
              </div>
            </dl>
          </div>
        </section>
        <div className="admin-story-preview__body">
          <section>
            <span>FULL SYNOPSIS</span>
            <h2>The story</h2>
            <p>{story.synopsis || "No synopsis has been added."}</p>
          </section>
          <aside>
            <div>
              <span>MAIN CHARACTERS</span>
              <p>{story.main_characters || "Not added"}</p>
            </div>
            <div>
              <span>WORLD & SETTING</span>
              <p>{story.story_world || "Not added"}</p>
            </div>
            <div>
              <span>THEMES</span>
              <p>{story.themes || "Not added"}</p>
            </div>
            <div>
              <span>CONTENT WARNINGS</span>
              <p>{story.content_warnings || "None specified"}</p>
            </div>
          </aside>
        </div>
        <section className="admin-preview-episodes">
          <header>
            <div>
              <span>STORY STRUCTURE</span>
              <h2>Episodes</h2>
            </div>
            <strong>{story.episode_count}</strong>
          </header>
          {story.chapters?.length ? (
            story.chapters.map((chapter, index) => (
              <article key={chapter.id}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <div>
                  <strong>{chapter.title}</strong>
                  <p>
                    {chapter.content.slice(0, 180)}
                    {chapter.content.length > 180 ? "…" : ""}
                  </p>
                </div>
              </article>
            ))
          ) : (
            <div className="admin-preview-episodes__empty">
              <strong>No episodes yet</strong>
              <p>Add story content before publishing.</p>
            </div>
          )}
        </section>
      </article>
    </main>
  );
}
