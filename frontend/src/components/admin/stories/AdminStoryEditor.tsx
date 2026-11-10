"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import {
  createAdminStory,
  deleteAdminStory,
  getAdminStory,
  getAdminStoryOptions,
  transitionAdminStory,
  updateAdminStory,
  type AdminStory,
  type AdminStoryAction,
  type AdminStoryInput,
  type AdminStoryOptions,
} from "@/lib/admin/stories";
import { PlatformError } from "@/lib/platform/client";
import { AdminStoryActionDialog } from "./AdminStoryActionDialog";

const emptyDraft: AdminStoryInput = {
  title: "",
  short_description: "",
  synopsis: "",
  genre_id: null,
  language: "English",
  age_rating: "13+",
  main_characters: "",
  story_world: "",
  themes: "",
  story_type: "serial",
  content_warnings: "",
};

function toInput(story: AdminStory): AdminStoryInput {
  return {
    title: story.title,
    short_description: story.short_description,
    synopsis: story.synopsis ?? "",
    genre_id: story.genre_id,
    language: story.language,
    age_rating: story.age_rating,
    main_characters: story.main_characters ?? "",
    story_world: story.story_world ?? "",
    themes: story.themes ?? "",
    story_type: story.story_type,
    content_warnings: story.content_warnings ?? "",
  };
}

export function AdminStoryEditor({ storyId }: { storyId?: string }) {
  const router = useRouter();
  const [story, setStory] = useState<AdminStory | null>(null);
  const [options, setOptions] = useState<AdminStoryOptions | null>(null);
  const [draft, setDraft] = useState<AdminStoryInput>(emptyDraft);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [fields, setFields] = useState<Record<string, string[]>>({});
  const [action, setAction] = useState<AdminStoryAction | null>(null);
  const [actionPending, setActionPending] = useState(false);
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([
      getAdminStoryOptions(),
      storyId ? getAdminStory(storyId) : Promise.resolve(null),
    ])
      .then(([storyOptions, existing]) => {
        if (!active) return;
        setOptions(storyOptions);
        if (existing) {
          setStory(existing);
          setDraft(toInput(existing));
        }
      })
      .catch((reason: unknown) => {
        if (!active) return;
        setMessage(
          reason instanceof Error
            ? reason.message
            : "The story editor could not be loaded.",
        );
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [storyId]);

  function update<K extends keyof AdminStoryInput>(
    key: K,
    value: AdminStoryInput[K],
  ) {
    setDraft((current) => ({ ...current, [key]: value }));
    setFields((current) => ({ ...current, [key]: [] }));
    setMessage("");
  }

  function validate() {
    const next: Record<string, string[]> = {};
    if (!draft.title.trim()) next.title = ["Story title is required."];
    if (!draft.short_description.trim())
      next.short_description = ["Add a short description."];
    if (!draft.synopsis.trim()) next.synopsis = ["Add the full synopsis."];
    if (!draft.genre_id) next.genre_id = ["Choose a genre."];
    if (!draft.language.trim()) next.language = ["Choose a language."];
    setFields(next);
    return Object.keys(next).length === 0;
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!validate()) return;
    setSaving(true);
    setMessage("");
    setFields({});
    try {
      const saved = story
        ? await updateAdminStory(story.id, draft)
        : await createAdminStory(draft);
      setStory(saved);
      setDraft(toInput(saved));
      if (!story) {
        router.replace(`/admin/stories/${saved.id}/edit`);
      } else {
        setMessage("Draft changes saved.");
      }
    } catch (reason) {
      if (reason instanceof PlatformError) {
        setFields(reason.fields);
        setMessage(reason.message);
      } else {
        setMessage("The story could not be saved. Try again.");
      }
    } finally {
      setSaving(false);
    }
  }

  async function confirmAction(reason: string) {
    if (!story || !action) return;
    setActionPending(true);
    setActionError("");
    try {
      if (action === "delete") {
        await deleteAdminStory(story.id, reason);
        router.replace("/admin/stories");
        return;
      }
      const updated = await transitionAdminStory(story.id, action, reason);
      setStory(updated);
      setDraft(toInput(updated));
      setAction(null);
      setMessage(
        action === "publish"
          ? "Story published successfully."
          : action === "unpublish"
            ? "Story returned to draft."
            : "Story archived.",
      );
    } catch (reason) {
      setActionError(
        reason instanceof PlatformError
          ? Object.values(reason.fields).flat().join(" ") || reason.message
          : "The story action could not be completed.",
      );
    } finally {
      setActionPending(false);
    }
  }

  if (loading) {
    return (
      <main className="admin-content">
        <section className="admin-story-editor-loading" aria-busy="true">
          <div />
          <div />
          <div />
        </section>
      </main>
    );
  }

  if (!options) {
    return (
      <main className="admin-content">
        <section className="admin-state admin-state--error" role="alert">
          <span>STORY EDITOR</span>
          <h1>The editor could not be loaded.</h1>
          <p>{message}</p>
          <Link className="button button--secondary" href="/admin/stories">
            Back to stories
          </Link>
        </section>
      </main>
    );
  }

  const published = story?.status === "published";

  return (
    <main className="admin-content admin-story-editor-page">
      <header className="admin-editor-header">
        <div>
          <Link href="/admin/stories">← Story library</Link>
          <span>{story ? "EDIT STORY" : "NEW STORY"}</span>
          <h1>{story ? story.title : "Create a new story"}</h1>
          <p>
            {published
              ? "Unpublish this story before editing its live metadata."
              : "Build a clear editorial foundation, then add episodes and publish."}
          </p>
        </div>
        <div className="admin-editor-header__actions">
          {story ? (
            <Link
              className="button button--secondary"
              href={`/admin/stories/${story.id}/preview`}
            >
              Preview
            </Link>
          ) : null}
          {story?.status === "published" ? (
            <button
              className="button button--secondary"
              onClick={() => setAction("unpublish")}
            >
              Unpublish
            </button>
          ) : null}
          {story && story.status !== "published" ? (
            <button
              className="button button--primary"
              onClick={() => setAction("publish")}
            >
              Publish
            </button>
          ) : null}
          <button
            className="button button--primary"
            type="submit"
            form="admin-story-form"
            disabled={saving || published}
          >
            {saving ? "Saving…" : story ? "Save changes" : "Save draft"}
          </button>
        </div>
      </header>

      {published ? (
        <div className="admin-editor-notice">
          <strong>Published and protected</strong>
          <span>
            Public stories cannot be edited until they return to draft.
          </span>
        </div>
      ) : null}

      <form
        id="admin-story-form"
        className="admin-story-form"
        onSubmit={save}
        noValidate
      >
        <fieldset disabled={saving || published}>
          <section className="admin-editor-section">
            <header>
              <span>01</span>
              <div>
                <h2>Basic information</h2>
                <p>How readers and editors identify this story.</p>
              </div>
            </header>
            <div className="admin-form-grid">
              <label className="admin-form-field is-wide">
                <span>Story title *</span>
                <input
                  value={draft.title}
                  maxLength={200}
                  onChange={(event) => update("title", event.target.value)}
                  aria-invalid={Boolean(fields.title?.length)}
                />
                {fields.title?.map((item) => (
                  <small className="is-error" key={item}>
                    {item}
                  </small>
                ))}
              </label>
              <label className="admin-form-field is-wide">
                <span>Short description *</span>
                <textarea
                  rows={2}
                  maxLength={280}
                  value={draft.short_description}
                  onChange={(event) =>
                    update("short_description", event.target.value)
                  }
                  aria-invalid={Boolean(fields.short_description?.length)}
                />
                <small>
                  {draft.short_description.length}/280 · Used in cards and
                  search results
                </small>
                {fields.short_description?.map((item) => (
                  <small className="is-error" key={item}>
                    {item}
                  </small>
                ))}
              </label>
              <label className="admin-form-field is-wide">
                <span>Full synopsis *</span>
                <textarea
                  rows={6}
                  maxLength={6000}
                  value={draft.synopsis}
                  onChange={(event) => update("synopsis", event.target.value)}
                  aria-invalid={Boolean(fields.synopsis?.length)}
                />
                {fields.synopsis?.map((item) => (
                  <small className="is-error" key={item}>
                    {item}
                  </small>
                ))}
              </label>
              <label className="admin-form-field">
                <span>Genre *</span>
                <select
                  value={draft.genre_id ?? ""}
                  onChange={(event) =>
                    update("genre_id", event.target.value || null)
                  }
                  aria-invalid={Boolean(fields.genre_id?.length)}
                >
                  <option value="">Select genre</option>
                  {options.genres.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
                {fields.genre_id?.map((item) => (
                  <small className="is-error" key={item}>
                    {item}
                  </small>
                ))}
              </label>
              <label className="admin-form-field">
                <span>Language *</span>
                <input
                  value={draft.language}
                  maxLength={64}
                  onChange={(event) => update("language", event.target.value)}
                  aria-invalid={Boolean(fields.language?.length)}
                />
                {fields.language?.map((item) => (
                  <small className="is-error" key={item}>
                    {item}
                  </small>
                ))}
              </label>
              <label className="admin-form-field">
                <span>Age rating</span>
                <select
                  value={draft.age_rating}
                  onChange={(event) => update("age_rating", event.target.value)}
                >
                  {options.age_ratings.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="admin-form-field">
                <span>Publication status</span>
                <select value={story?.status ?? "draft"} disabled>
                  {options.statuses.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
                <small>Status changes use the audited controls above.</small>
              </label>
            </div>
          </section>

          <section className="admin-editor-section">
            <header>
              <span>02</span>
              <div>
                <h2>Story images</h2>
                <p>Managed files only—external image URLs are not accepted.</p>
              </div>
            </header>
            <div className="admin-image-slot-grid">
              {[
                ["cover", "Story cover", "2:3 portrait"],
                ["banner", "Story banner", "16:6 cinematic"],
                ["thumbnail", "Story thumbnail", "16:9 landscape"],
              ].map(([key, label, ratio]) => (
                <div className="admin-image-slot" key={key}>
                  {key === "cover" && story?.cover_image_url ? (
                    <img
                      src={story.cover_image_url}
                      alt="Current story cover"
                    />
                  ) : (
                    <div>
                      <span aria-hidden="true">▧</span>
                      <strong>{label}</strong>
                      <small>{ratio}</small>
                    </div>
                  )}
                  <button type="button" disabled>
                    Choose image
                  </button>
                  <small>{options.image_uploads.detail}</small>
                </div>
              ))}
            </div>
          </section>

          <section className="admin-editor-section">
            <header>
              <span>03</span>
              <div>
                <h2>Story details</h2>
                <p>
                  Give the editorial team enough context to present the world
                  responsibly.
                </p>
              </div>
            </header>
            <div className="admin-form-grid">
              <label className="admin-form-field">
                <span>Story type</span>
                <select
                  value={draft.story_type}
                  onChange={(event) => update("story_type", event.target.value)}
                >
                  {options.story_types.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="admin-form-field">
                <span>Themes</span>
                <input
                  value={draft.themes}
                  maxLength={1000}
                  onChange={(event) => update("themes", event.target.value)}
                  placeholder="Legacy, courage, belonging"
                />
              </label>
              <label className="admin-form-field is-wide">
                <span>Main characters</span>
                <textarea
                  rows={4}
                  maxLength={2000}
                  value={draft.main_characters}
                  onChange={(event) =>
                    update("main_characters", event.target.value)
                  }
                  placeholder="Name — role and defining motivation"
                />
              </label>
              <label className="admin-form-field is-wide">
                <span>Story world or setting</span>
                <textarea
                  rows={4}
                  maxLength={3000}
                  value={draft.story_world}
                  onChange={(event) =>
                    update("story_world", event.target.value)
                  }
                />
              </label>
              <label className="admin-form-field is-wide">
                <span>Content warnings</span>
                <textarea
                  rows={3}
                  maxLength={1000}
                  value={draft.content_warnings}
                  onChange={(event) =>
                    update("content_warnings", event.target.value)
                  }
                  placeholder="Describe sensitive material, or leave blank when none apply."
                />
              </label>
            </div>
          </section>
        </fieldset>

        <div className="admin-editor-footer">
          <div role="status" aria-live="polite">
            {message}
          </div>
          <div>
            {story && story.status !== "archived" ? (
              <button
                className="admin-text-button"
                type="button"
                onClick={() => setAction("archive")}
              >
                Archive story
              </button>
            ) : null}
            {story ? (
              <button
                className="admin-text-button is-danger"
                type="button"
                onClick={() => setAction("delete")}
              >
                Delete story
              </button>
            ) : null}
            <Link className="button button--secondary" href="/admin/stories">
              Cancel
            </Link>
            <button
              className="button button--primary"
              type="submit"
              disabled={saving || published}
            >
              {saving ? "Saving…" : story ? "Save changes" : "Save draft"}
            </button>
          </div>
        </div>
      </form>

      {story && action ? (
        <AdminStoryActionDialog
          story={story}
          action={action}
          pending={actionPending}
          error={actionError}
          onCancel={() => !actionPending && setAction(null)}
          onConfirm={(reason) => void confirmAction(reason)}
        />
      ) : null}
    </main>
  );
}
