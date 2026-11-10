"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useState } from "react";
import {
  deleteAdminStory,
  getAdminStoryOptions,
  listAdminStories,
  transitionAdminStory,
  type AdminStory,
  type AdminStoryAction,
  type AdminStoryOptions,
  type AdminStoryPage,
} from "@/lib/admin/stories";
import { PlatformError } from "@/lib/platform/client";
import { AdminStoryActionDialog } from "./AdminStoryActionDialog";

const emptyPage: AdminStoryPage = {
  count: 0,
  next: null,
  previous: null,
  results: [],
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export function AdminStoryManager() {
  const [data, setData] = useState<AdminStoryPage>(emptyPage);
  const [options, setOptions] = useState<AdminStoryOptions | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [genre, setGenre] = useState("");
  const [ordering, setOrdering] = useState("-created_at");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<{
    story: AdminStory;
    action: AdminStoryAction;
  } | null>(null);
  const [actionPending, setActionPending] = useState(false);
  const [actionError, setActionError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const stories = await listAdminStories({
        page,
        pageSize: 10,
        search,
        status,
        genre,
        ordering,
      });
      setData(stories);
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "Stories could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }, [genre, ordering, page, search, status]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    let active = true;
    getAdminStoryOptions()
      .then((value) => active && setOptions(value))
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  function submitSearch(event: FormEvent) {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  }

  async function confirmAction(reason: string) {
    if (!selected) return;
    setActionPending(true);
    setActionError("");
    try {
      if (selected.action === "delete") {
        await deleteAdminStory(selected.story.id, reason);
      } else {
        await transitionAdminStory(selected.story.id, selected.action, reason);
      }
      setSelected(null);
      await load();
    } catch (cause) {
      setActionError(
        cause instanceof PlatformError
          ? Object.values(cause.fields).flat().join(" ") || cause.message
          : "The story action could not be completed.",
      );
    } finally {
      setActionPending(false);
    }
  }

  const pageCount = Math.max(1, Math.ceil(data.count / 10));

  return (
    <main className="admin-content admin-story-page">
      <header className="admin-page-heading admin-story-heading">
        <div>
          <span>CONTENT LIBRARY</span>
          <h1>Story management</h1>
          <p>Shape the DANIVIX story catalog from draft to publication.</p>
        </div>
        <Link className="button button--primary" href="/admin/stories/create">
          <span aria-hidden="true">＋</span> Create story
        </Link>
      </header>

      <section className="admin-story-toolbar" aria-label="Story filters">
        <form onSubmit={submitSearch} role="search">
          <span aria-hidden="true">⌕</span>
          <input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search title or author…"
            aria-label="Search stories"
          />
          <button type="submit">Search</button>
        </form>
        <select
          aria-label="Filter by status"
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            setPage(1);
          }}
        >
          <option value="">All statuses</option>
          {options?.statuses.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter by genre"
          value={genre}
          onChange={(event) => {
            setGenre(event.target.value);
            setPage(1);
          }}
        >
          <option value="">All genres</option>
          {options?.genres.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
        <select
          aria-label="Sort stories"
          value={ordering}
          onChange={(event) => setOrdering(event.target.value)}
        >
          <option value="-created_at">Newest first</option>
          <option value="created_at">Oldest first</option>
          <option value="title">Title A–Z</option>
          <option value="-updated_at">Recently updated</option>
        </select>
      </section>

      {error ? (
        <section className="admin-state admin-state--error" role="alert">
          <span>STORY SERVICE</span>
          <h2>Stories could not be loaded.</h2>
          <p>{error}</p>
          <button
            className="button button--primary"
            onClick={() => void load()}
          >
            Try again
          </button>
        </section>
      ) : loading ? (
        <section
          className="admin-story-table admin-story-table--loading"
          aria-busy="true"
        >
          {Array.from({ length: 5 }, (_, index) => (
            <div key={index} />
          ))}
        </section>
      ) : data.results.length === 0 ? (
        <section className="admin-state admin-state--empty">
          <span>NO STORIES FOUND</span>
          <h2>
            {search || status || genre
              ? "No stories match these filters."
              : "Your editorial library is ready."}
          </h2>
          <p>
            {search || status || genre
              ? "Adjust the search or filters and try again."
              : "Create the first structured story for DANIVIX."}
          </p>
          {!search && !status && !genre ? (
            <Link
              className="button button--primary"
              href="/admin/stories/create"
            >
              Create story
            </Link>
          ) : null}
        </section>
      ) : (
        <>
          <section className="admin-story-table" aria-label="Stories">
            <div className="admin-story-table__head">
              <span>Story</span>
              <span>Genre</span>
              <span>Author</span>
              <span>Episodes</span>
              <span>Status</span>
              <span>Created</span>
              <span>Actions</span>
            </div>
            {data.results.map((story) => (
              <article className="admin-story-row" key={story.id}>
                <div className="admin-story-cell admin-story-cell--title">
                  <div className="admin-story-cover">
                    {story.cover_image_url ? (
                      <img src={story.cover_image_url} alt="" />
                    ) : (
                      <span>{story.title.slice(0, 1)}</span>
                    )}
                  </div>
                  <div>
                    <strong>{story.title}</strong>
                    <small>
                      {story.short_description || "Description not added"}
                    </small>
                  </div>
                </div>
                <div className="admin-story-cell" data-label="Genre">
                  {story.genre_name || "Unassigned"}
                </div>
                <div className="admin-story-cell" data-label="Author">
                  <strong>{story.author_name}</strong>
                  <small>{story.author_email}</small>
                </div>
                <div className="admin-story-cell" data-label="Episodes">
                  {story.episode_count}
                </div>
                <div className="admin-story-cell" data-label="Status">
                  <span className={`admin-story-status is-${story.status}`}>
                    {story.status}
                  </span>
                </div>
                <div className="admin-story-cell" data-label="Created">
                  {formatDate(story.created_at)}
                </div>
                <div className="admin-story-actions">
                  <Link href={`/admin/stories/${story.id}/preview`}>
                    Preview
                  </Link>
                  <Link href={`/admin/stories/${story.id}/edit`}>Edit</Link>
                  {story.status === "published" ? (
                    <button
                      onClick={() =>
                        setSelected({ story, action: "unpublish" })
                      }
                    >
                      Unpublish
                    </button>
                  ) : (
                    <button
                      onClick={() => setSelected({ story, action: "publish" })}
                    >
                      Publish
                    </button>
                  )}
                  {story.status !== "archived" ? (
                    <button
                      onClick={() => setSelected({ story, action: "archive" })}
                    >
                      Archive
                    </button>
                  ) : null}
                  <button
                    className="is-danger"
                    onClick={() => setSelected({ story, action: "delete" })}
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </section>
          <footer className="admin-pagination">
            <span>
              Showing {(page - 1) * 10 + 1}–{Math.min(page * 10, data.count)} of{" "}
              {data.count}
            </span>
            <div>
              <button
                disabled={!data.previous}
                onClick={() => setPage((value) => Math.max(1, value - 1))}
              >
                ← Previous
              </button>
              <span>
                Page {page} of {pageCount}
              </span>
              <button
                disabled={!data.next}
                onClick={() => setPage((value) => value + 1)}
              >
                Next →
              </button>
            </div>
          </footer>
        </>
      )}

      {selected ? (
        <AdminStoryActionDialog
          story={selected.story}
          action={selected.action}
          pending={actionPending}
          error={actionError}
          onCancel={() => !actionPending && setSelected(null)}
          onConfirm={(reason) => void confirmAction(reason)}
        />
      ) : null}
    </main>
  );
}
