"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  listProjects,
  listSourceStories,
  StudioError,
} from "@/lib/studio/client";
import type { StudioProject } from "@/lib/studio/types";
import type { TextStory } from "@/lib/writing/types";

export function StudioDashboard() {
  const [projects, setProjects] = useState<StudioProject[]>([]);
  const [stories, setStories] = useState<TextStory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    void Promise.all([listProjects(), listSourceStories()])
      .then(([projectItems, storyItems]) => {
        if (!active) return;
        setProjects(projectItems);
        setStories(storyItems);
      })
      .catch((reason: unknown) => {
        if (!active) return;
        setError(
          reason instanceof StudioError && reason.status === 403
            ? "Movie Studio requires a Creator account. Your free story-writing tools remain available."
            : reason instanceof StudioError && reason.status === 401
              ? "Your session expired. Sign in again to open Movie Studio."
              : "Movie Studio could not be loaded. Please try again.",
        );
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <header className="studio-hero">
        <div>
          <span className="eyebrow">CREATOR WORKSPACE</span>
          <h1>AI Movie Studio</h1>
          <p>
            Plan an adaptation, refine every scene, review the verified cost,
            and confirm generation only when you are ready.
          </p>
        </div>
        <Link className="button button--secondary" href="/stories/new">
          Write a free story
        </Link>
      </header>

      {loading ? (
        <div className="studio-status">Loading your private Studio…</div>
      ) : null}
      {error ? (
        <div className="studio-status studio-status--error" role="alert">
          {error}
        </div>
      ) : null}

      {!loading && !error ? (
        <>
          <section className="studio-section" aria-labelledby="source-heading">
            <div className="studio-section__heading">
              <div>
                <span className="eyebrow">START</span>
                <h2 id="source-heading">Choose your source story</h2>
              </div>
              <Link className="button button--primary" href="/studio/new">
                Start without a story
              </Link>
            </div>
            {stories.length ? (
              <div className="studio-source-grid">
                {stories.map((story) => (
                  <article className="studio-source-card" key={story.id}>
                    <span
                      className={`status-pill status-pill--${story.status}`}
                    >
                      {story.status}
                    </span>
                    <h3>{story.title || "Untitled story"}</h3>
                    <p>{story.synopsis || "No synopsis yet."}</p>
                    <span>
                      {story.chapters.length} chapter
                      {story.chapters.length === 1 ? "" : "s"}
                    </span>
                    <Link
                      className="text-link"
                      href={`/studio/new?story=${story.id}`}
                    >
                      Adapt this story →
                    </Link>
                  </article>
                ))}
              </div>
            ) : (
              <div className="studio-empty">
                <h3>No source stories yet</h3>
                <p>
                  Write a story for free, or begin a standalone movie project.
                </p>
              </div>
            )}
          </section>

          <section
            className="studio-section"
            aria-labelledby="projects-heading"
          >
            <div className="studio-section__heading">
              <div>
                <span className="eyebrow">RESUME</span>
                <h2 id="projects-heading">Your movie projects</h2>
              </div>
            </div>
            {projects.length ? (
              <div className="studio-project-grid">
                {projects.map((project) => (
                  <Link
                    className="studio-project-card"
                    href={`/studio/projects/${project.id}`}
                    key={project.id}
                  >
                    <span
                      className={`status-pill status-pill--${project.status}`}
                    >
                      {project.status.replaceAll("_", " ")}
                    </span>
                    <h3>{project.title}</h3>
                    <p>{project.description}</p>
                    <dl>
                      <div>
                        <dt>Source</dt>
                        <dd>
                          {project.sourceStoryTitle || "Original concept"}
                        </dd>
                      </div>
                      <div>
                        <dt>Format</dt>
                        <dd>{project.targetFormat}</dd>
                      </div>
                    </dl>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="studio-empty">
                <h3>No movie projects</h3>
                <p>Your configured adaptations will appear here.</p>
              </div>
            )}
          </section>
        </>
      ) : null}
    </>
  );
}
