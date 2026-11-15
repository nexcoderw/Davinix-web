"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Genre } from "@/lib/catalog/types";
import { ImageDropzone } from "@/components/forms/ImageDropzone";
import {
  addTextChapter,
  deleteTextChapter,
  getOwnedTextStory,
  publishTextStory,
  reorderTextChapters,
  updateTextChapter,
  updateTextStory,
  uploadTextStoryCover,
  WritingError,
} from "@/lib/writing/client";
import type {
  FieldErrors,
  StoryDraftInput,
  TextChapter,
  TextStory,
} from "@/lib/writing/types";

type SaveState = "idle" | "dirty" | "saving" | "saved" | "failed";

function storyInput(story: TextStory): StoryDraftInput {
  return {
    title: story.title,
    synopsis: story.synopsis,
    coverUrl: story.coverUrl,
    genreId: story.genreId,
  };
}

export function StoryEditor({
  storyId,
  genres,
}: {
  storyId: string;
  genres: Genre[];
}) {
  const router = useRouter();
  const [story, setStory] = useState<TextStory | null>(null);
  const [draft, setDraft] = useState<StoryDraftInput | null>(null);
  const [chapters, setChapters] = useState<TextChapter[]>([]);
  const [activeChapterId, setActiveChapterId] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [message, setMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [publishing, setPublishing] = useState(false);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverUploading, setCoverUploading] = useState(false);
  const editVersion = useRef(0);
  const dirtyChapterIds = useRef(new Set<string>());
  const saveController = useRef<AbortController | null>(null);

  useEffect(() => {
    let current = true;
    void getOwnedTextStory(storyId)
      .then((value) => {
        if (!current) return;
        setStory(value);
        setDraft(storyInput(value));
        setChapters(value.chapters);
        setActiveChapterId(value.chapters[0]?.id ?? null);
        setSaveState("saved");
      })
      .catch((error: unknown) => {
        if (!current) return;
        setMessage(
          error instanceof WritingError && error.status === 401
            ? "Your session expired. Sign in again to continue writing."
            : error instanceof WritingError && error.status === 403
              ? "You do not have permission to edit this story."
              : "This draft could not be loaded.",
        );
        setSaveState("failed");
      });
    return () => {
      current = false;
      saveController.current?.abort();
    };
  }, [storyId]);

  const activeChapter = useMemo(
    () => chapters.find((chapter) => chapter.id === activeChapterId) ?? null,
    [activeChapterId, chapters],
  );

  function markDirty() {
    editVersion.current += 1;
    setSaveState("dirty");
    setMessage("");
    setFieldErrors({});
  }

  function updateDraft(key: keyof StoryDraftInput, value: string | null) {
    setDraft((current) => (current ? { ...current, [key]: value } : current));
    markDirty();
  }

  function updateChapter(key: "title" | "content", value: string) {
    if (!activeChapter) return;
    dirtyChapterIds.current.add(activeChapter.id);
    setChapters((current) =>
      current.map((chapter) =>
        chapter.id === activeChapter.id
          ? { ...chapter, [key]: value }
          : chapter,
      ),
    );
    markDirty();
  }

  async function uploadCover(file: File) {
    if (!story) return;
    setCoverFile(file);
    setCoverUploading(true);
    setMessage("");
    try {
      const updated = await uploadTextStoryCover(story.id, file);
      setStory(updated);
      setDraft(storyInput(updated));
      setCoverFile(null);
      setSaveState("saved");
    } catch (error) {
      setMessage(
        error instanceof WritingError
          ? error.message
          : "The cover image could not be uploaded.",
      );
    } finally {
      setCoverUploading(false);
    }
  }

  const save = useCallback(async (): Promise<boolean> => {
    if (!story || !draft || story.status !== "draft") return true;
    saveController.current?.abort();
    const controller = new AbortController();
    saveController.current = controller;
    const version = editVersion.current;
    const chapterIds = [...dirtyChapterIds.current];
    const chapterSnapshots = chapters.filter((chapter) =>
      chapterIds.includes(chapter.id),
    );
    setSaveState("saving");
    setMessage("");
    try {
      await Promise.all([
        updateTextStory(story.id, draft, controller.signal),
        ...chapterSnapshots.map((chapter) =>
          updateTextChapter(
            story.id,
            chapter.id,
            { title: chapter.title, content: chapter.content },
            controller.signal,
          ),
        ),
      ]);
      if (controller.signal.aborted) return false;
      if (editVersion.current === version) {
        dirtyChapterIds.current.clear();
        setSaveState("saved");
      } else {
        setSaveState("dirty");
      }
      return true;
    } catch (error) {
      if (controller.signal.aborted) return false;
      setSaveState("failed");
      if (error instanceof WritingError) {
        setMessage(
          error.status === 401
            ? "Your session expired. Sign in again before saving."
            : error.message,
        );
        setFieldErrors(error.fields);
      } else {
        setMessage(
          "Your latest changes are still unsaved. Check your connection and retry.",
        );
      }
      return false;
    }
  }, [chapters, draft, story]);

  useEffect(() => {
    if (saveState !== "dirty") return;
    const timeout = window.setTimeout(() => void save(), 1_000);
    return () => window.clearTimeout(timeout);
  }, [save, saveState]);

  useEffect(() => {
    function warn(event: BeforeUnloadEvent) {
      if (
        saveState !== "dirty" &&
        saveState !== "saving" &&
        saveState !== "failed"
      )
        return;
      event.preventDefault();
      event.returnValue = "";
    }
    function guardNavigation(event: MouseEvent) {
      if (
        saveState !== "dirty" &&
        saveState !== "saving" &&
        saveState !== "failed"
      )
        return;
      const target =
        event.target instanceof Element ? event.target.closest("a") : null;
      if (!target || target.target === "_blank") return;
      const destination = new URL(target.href, window.location.href);
      if (
        destination.origin !== window.location.origin ||
        destination.href === window.location.href
      )
        return;
      if (
        !window.confirm("You have unsaved changes. Leave this page anyway?")
      ) {
        event.preventDefault();
        event.stopPropagation();
      }
    }
    window.addEventListener("beforeunload", warn);
    document.addEventListener("click", guardNavigation, true);
    return () => {
      window.removeEventListener("beforeunload", warn);
      document.removeEventListener("click", guardNavigation, true);
    };
  }, [saveState]);

  async function addChapter() {
    if (!story || !(await save())) return;
    try {
      const chapter = await addTextChapter(story.id, {
        title: `Chapter ${chapters.length + 1}`,
        content: "",
      });
      setChapters((current) => [...current, chapter]);
      setActiveChapterId(chapter.id);
      setSaveState("saved");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "The chapter could not be added.",
      );
    }
  }

  async function removeChapter() {
    if (!story || !activeChapter) return;
    if (
      !window.confirm(`Delete “${activeChapter.title}”? This cannot be undone.`)
    )
      return;
    try {
      await deleteTextChapter(story.id, activeChapter.id);
      const remaining = chapters.filter(
        (chapter) => chapter.id !== activeChapter.id,
      );
      dirtyChapterIds.current.delete(activeChapter.id);
      setChapters(remaining);
      setActiveChapterId(remaining[0]?.id ?? null);
      setSaveState("saved");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "The chapter could not be deleted.",
      );
    }
  }

  async function moveChapter(direction: -1 | 1) {
    if (!story || !activeChapter) return;
    const index = chapters.findIndex(
      (chapter) => chapter.id === activeChapter.id,
    );
    const target = index + direction;
    if (target < 0 || target >= chapters.length || !(await save())) return;
    const reordered = [...chapters];
    [reordered[index], reordered[target]] = [
      reordered[target],
      reordered[index],
    ];
    try {
      await reorderTextChapters(
        story.id,
        reordered.map((chapter) => chapter.id),
      );
      setChapters(
        reordered.map((chapter, position) => ({ ...chapter, position })),
      );
      setSaveState("saved");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "The chapters could not be reordered.",
      );
    }
  }

  async function preview() {
    if (await save()) router.push(`/stories/manage/${storyId}/preview`);
  }

  async function publish() {
    if (!story || !(await save())) return;
    if (
      !window.confirm(
        "Publish this story now? Published stories cannot currently be edited or unpublished.",
      )
    )
      return;
    setPublishing(true);
    setMessage("");
    try {
      const published = await publishTextStory(story.id);
      setStory(published);
      router.push(`/stories/read/${published.id}`);
    } catch (error) {
      if (error instanceof WritingError) {
        setMessage(error.message);
        setFieldErrors(error.fields);
      } else {
        setMessage(
          "The story could not be published. Your draft remains private.",
        );
      }
      setPublishing(false);
    }
  }

  if (!story || !draft)
    return (
      <div
        className={`reader-status${saveState === "failed" ? " reader-status--error" : ""}`}
        role={saveState === "failed" ? "alert" : undefined}
      >
        {message || "Opening your writing room…"}
      </div>
    );

  if (story.status === "published")
    return (
      <section className="status-panel">
        <span className="status-panel__mark">✓</span>
        <div>
          <span className="eyebrow">PUBLISHED</span>
          <h2>Your story is live.</h2>
          <p>
            Published stories are currently immutable. Readers can now access
            this version.
          </p>
        </div>
        <button
          className="button button--primary"
          type="button"
          onClick={() => router.push(`/stories/read/${story.id}`)}
        >
          Read published story
        </button>
      </section>
    );

  return (
    <div className="story-editor">
      <header className="story-editor__header">
        <div>
          <span className="eyebrow">PRIVATE DRAFT · FREE WRITING</span>
          <h1>{draft.title || "Untitled story"}</h1>
        </div>
        <div className="editor-actions">
          <span
            className={`save-indicator save-indicator--${saveState}`}
            aria-live="polite"
          >
            {saveState === "dirty"
              ? "Unsaved changes"
              : saveState === "saving"
                ? "Saving…"
                : saveState === "failed"
                  ? "Save failed"
                  : "Saved"}
          </span>
          <button
            type="button"
            className="button button--secondary button--compact"
            onClick={() => void save()}
          >
            Save
          </button>
          <button
            type="button"
            className="button button--secondary button--compact"
            onClick={() => void preview()}
          >
            Preview
          </button>
          <button
            type="button"
            className="button button--primary button--compact"
            disabled={publishing}
            onClick={() => void publish()}
          >
            {publishing ? "Publishing…" : "Publish"}
          </button>
        </div>
      </header>
      <div className="story-editor__body">
        <aside className="chapter-panel" aria-label="Story chapters">
          <div className="chapter-panel__heading">
            <h2>Chapters</h2>
            <button
              type="button"
              className="icon-text-button"
              onClick={() => void addChapter()}
            >
              + Add
            </button>
          </div>
          {chapters.length ? (
            <ol>
              {chapters.map((chapter, index) => (
                <li key={chapter.id}>
                  <button
                    type="button"
                    aria-current={
                      chapter.id === activeChapterId ? "true" : undefined
                    }
                    onClick={() => setActiveChapterId(chapter.id)}
                  >
                    <span>{index + 1}</span>
                    {chapter.title || "Untitled chapter"}
                  </button>
                </li>
              ))}
            </ol>
          ) : (
            <p>No chapters yet. Add one to begin writing.</p>
          )}
        </aside>
        <main className="writing-canvas">
          <details className="story-details-panel">
            <summary>Story details</summary>
            <div className="story-details-grid">
              <div className="field-group">
                <label htmlFor="editor-title">Title</label>
                <input
                  id="editor-title"
                  value={draft.title}
                  maxLength={200}
                  onChange={(event) => updateDraft("title", event.target.value)}
                  aria-invalid={Boolean(fieldErrors.title)}
                />
                {fieldErrors.title && (
                  <span className="field-error">
                    {fieldErrors.title.join(" ")}
                  </span>
                )}
              </div>
              <div className="field-group">
                <label htmlFor="editor-genre">Genre</label>
                <select
                  id="editor-genre"
                  value={draft.genreId ?? ""}
                  onChange={(event) =>
                    updateDraft("genreId", event.target.value || null)
                  }
                >
                  <option value="">No genre</option>
                  {genres.map((genre) => (
                    <option value={genre.id} key={genre.id}>
                      {genre.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field-group field-group--wide">
                <label htmlFor="editor-synopsis">Synopsis</label>
                <textarea
                  id="editor-synopsis"
                  rows={4}
                  maxLength={2000}
                  value={draft.synopsis}
                  onChange={(event) =>
                    updateDraft("synopsis", event.target.value)
                  }
                  aria-invalid={Boolean(fieldErrors.synopsis)}
                />
                {fieldErrors.synopsis && (
                  <span className="field-error">
                    {fieldErrors.synopsis.join(" ")}
                  </span>
                )}
              </div>
              <div className="field-group field-group--wide">
                <ImageDropzone
                  label="Cover image"
                  currentSrc={draft.coverUrl}
                  alt="Story cover preview"
                  shape="portrait"
                  file={coverFile}
                  onFile={(file) => void uploadCover(file)}
                  onError={setMessage}
                  busy={coverUploading}
                />
                {fieldErrors.cover_url && (
                  <span className="field-error">
                    {fieldErrors.cover_url.join(" ")}
                  </span>
                )}
              </div>
            </div>
          </details>
          {activeChapter ? (
            <section
              className="chapter-editor"
              aria-labelledby="chapter-editor-title"
            >
              <div className="chapter-editor__toolbar">
                <span className="eyebrow">
                  CHAPTER{" "}
                  {chapters.findIndex(
                    (chapter) => chapter.id === activeChapter.id,
                  ) + 1}
                </span>
                <div>
                  <button
                    type="button"
                    onClick={() => void moveChapter(-1)}
                    aria-label="Move chapter earlier"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    onClick={() => void moveChapter(1)}
                    aria-label="Move chapter later"
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    className="danger-text"
                    onClick={() => void removeChapter()}
                  >
                    Delete
                  </button>
                </div>
              </div>
              <input
                id="chapter-editor-title"
                className="chapter-title-input"
                value={activeChapter.title}
                maxLength={200}
                onChange={(event) => updateChapter("title", event.target.value)}
                aria-label="Chapter title"
              />
              <textarea
                className="chapter-content-input"
                value={activeChapter.content}
                maxLength={100000}
                onChange={(event) =>
                  updateChapter("content", event.target.value)
                }
                aria-label="Chapter content"
                placeholder="Begin this chapter…"
              />
            </section>
          ) : (
            <section className="chapter-empty">
              <h2>Your first page is waiting.</h2>
              <p>Add a chapter to begin writing.</p>
              <button
                type="button"
                className="button button--primary"
                onClick={() => void addChapter()}
              >
                Add first chapter
              </button>
            </section>
          )}
          <div className="editor-message" role="alert" aria-live="polite">
            {message}
            {fieldErrors.chapters ? ` ${fieldErrors.chapters.join(" ")}` : ""}
          </div>
        </main>
      </div>
    </div>
  );
}
