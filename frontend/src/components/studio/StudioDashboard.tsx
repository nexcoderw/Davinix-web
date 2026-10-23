"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { cinematicArtwork } from "@/components/catalog/cinematicArtwork";
import { Icon } from "@/components/icons/Icon";
import { platformRequest, PlatformError } from "@/lib/platform/client";
import type { CreditWallet } from "@/lib/platform/types";
import {
  listProjects,
  listSourceStories,
  StudioError,
} from "@/lib/studio/client";
import type { StudioProject } from "@/lib/studio/types";
import type { TextStory } from "@/lib/writing/types";

const studioActions = [
  {
    title: "Start with an idea",
    copy: "Describe your concept and shape it into a project.",
    href: "/studio/new",
    icon: "sparkles" as const,
  },
  {
    title: "Write a story",
    copy: "Build your screenplay from a free source story.",
    href: "/stories/new",
    icon: "film" as const,
  },
  {
    title: "Open a project",
    copy: "Return to your script, characters, and scenes.",
    href: "#studio-projects",
    icon: "library" as const,
  },
  {
    title: "Review sources",
    copy: "Choose one of your existing stories to adapt.",
    href: "#studio-sources",
    icon: "bookmark" as const,
  },
];

function updatedLabel(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Recently updated";
  return `Updated ${new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
  }).format(date)}`;
}

export function StudioDashboard() {
  const [projects, setProjects] = useState<StudioProject[]>([]);
  const [stories, setStories] = useState<TextStory[]>([]);
  const [wallet, setWallet] = useState<CreditWallet | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    void Promise.all([
      listProjects(),
      listSourceStories(),
      platformRequest<CreditWallet>("credits/wallet"),
    ])
      .then(([projectItems, storyItems, walletValue]) => {
        if (!active) return;
        setProjects(projectItems);
        setStories(storyItems);
        setWallet(walletValue);
      })
      .catch((reason: unknown) => {
        if (!active) return;
        setError(
          (reason instanceof StudioError || reason instanceof PlatformError) &&
            reason.status === 403
            ? "Movie Studio requires a Creator account. Your free story-writing tools remain available."
            : (reason instanceof StudioError ||
                  reason instanceof PlatformError) &&
                reason.status === 401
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
    <main className="studio-dashboard">
      <aside className="workspace-sidebar" aria-label="Studio workspace">
        <div>
          <strong>Workspace</strong>
          <nav>
            <Link href="/studio" aria-current="page">
              <Icon name="home" /> Overview
            </Link>
            <Link href="#studio-projects">
              <Icon name="library" /> My projects
            </Link>
            <Link href="#studio-sources">
              <Icon name="film" /> Source stories
            </Link>
            <Link href="/studio/new">
              <Icon name="sparkles" /> New project
            </Link>
          </nav>
        </div>
        {wallet ? (
          <section className="workspace-wallet" aria-label="Credit balance">
            <Icon name="sparkles" />
            <div>
              <strong>{wallet.available_credits} credits</strong>
              <span>Available to reserve</span>
            </div>
            <Link className="button button--primary" href="/billing">
              Manage credits
            </Link>
          </section>
        ) : null}
      </aside>

      <div className="studio-dashboard__content">
        <header className="studio-dashboard__heading">
          <div>
            <h1>Bring your story to life.</h1>
            <p>Create characters, build worlds, and turn ideas into movies.</p>
          </div>
          <Link className="button button--primary" href="/studio/new">
            + New project
          </Link>
        </header>

        <section className="studio-promo" aria-labelledby="studio-promo-title">
          <img src={cinematicArtwork(3)} alt="" />
          <div>
            <h2 id="studio-promo-title">What will you create today?</h2>
            <p>
              From a spark of an idea to a cinematic world. Your next great
              story could be yours.
            </p>
          </div>
        </section>

        <nav className="studio-action-grid" aria-label="Start creating">
          {studioActions.map((action) => (
            <Link href={action.href} key={action.title}>
              <Icon name={action.icon} />
              <span>
                <strong>{action.title}</strong>
                <small>{action.copy}</small>
              </span>
              <Icon name="arrow" />
            </Link>
          ))}
        </nav>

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
            <section
              className="studio-showcase"
              id="studio-projects"
              aria-labelledby="projects-heading"
            >
              <div className="studio-showcase__heading">
                <h2 id="projects-heading">Recent Projects</h2>
                <Link href="/studio/new">New project →</Link>
              </div>
              {projects.length ? (
                <div className="studio-project-showcase">
                  {projects.map((project, index) => (
                    <Link
                      href={`/studio/projects/${project.id}/script-editor`}
                      key={project.id}
                    >
                      <img src={cinematicArtwork(index, 1)} alt="" />
                      <div>
                        <strong>{project.title}</strong>
                        <span
                          className={`status-pill status-pill--${project.status}`}
                        >
                          {project.status.replaceAll("_", " ")}
                        </span>
                        <small>{updatedLabel(project.updatedAt)}</small>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="studio-empty">
                  <h3>No movie projects</h3>
                  <p>Your configured projects will appear here.</p>
                  <Link className="button button--primary" href="/studio/new">
                    Create project
                  </Link>
                </div>
              )}
            </section>

            <section
              className="studio-showcase"
              id="studio-sources"
              aria-labelledby="sources-heading"
            >
              <div className="studio-showcase__heading">
                <h2 id="sources-heading">Your Source Stories</h2>
                <Link href="/stories/new">Write a story →</Link>
              </div>
              {stories.length ? (
                <div className="studio-source-showcase">
                  {stories.map((story, index) => (
                    <Link href={`/studio/new?story=${story.id}`} key={story.id}>
                      <img src={cinematicArtwork(index, 2)} alt="" />
                      <div>
                        <strong>{story.title || "Untitled story"}</strong>
                        <span>
                          {story.chapters.length} chapter
                          {story.chapters.length === 1 ? "" : "s"}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="studio-empty">
                  <h3>No source stories yet</h3>
                  <p>
                    Write a story for free, or begin with an original concept.
                  </p>
                </div>
              )}
            </section>
          </>
        ) : null}
      </div>
    </main>
  );
}
