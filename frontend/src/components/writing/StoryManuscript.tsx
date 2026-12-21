"use client";

import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type UIEvent,
} from "react";
import { MediaArtwork } from "@/components/catalog/MediaArtwork";
import { ReaderPresence } from "@/components/story/ReaderPresence";
import { StoryEngagement } from "@/components/story/StoryEngagement";
import type { TextStory } from "@/lib/writing/types";

type ReaderTheme = "light" | "dark" | "sepia";
type ReaderPreferences = {
  theme: ReaderTheme;
  fontSize: "small" | "medium" | "large";
  lineHeight: "compact" | "comfortable" | "relaxed";
  fontFamily: "outfit" | "serif";
  width: "narrow" | "comfortable" | "wide";
  alignment: "left" | "justify";
};

const defaultPreferences: ReaderPreferences = {
  theme: "light",
  fontSize: "medium",
  lineHeight: "comfortable",
  fontFamily: "serif",
  width: "comfortable",
  alignment: "left",
};

const preferenceKey = "danivix-reader-preferences";

function readPreferences(): ReaderPreferences {
  try {
    const value = JSON.parse(
      window.localStorage.getItem(preferenceKey) ?? "null",
    ) as Partial<ReaderPreferences> | null;
    return { ...defaultPreferences, ...(value ?? {}) };
  } catch {
    return defaultPreferences;
  }
}

export function StoryManuscript({
  story,
  preview = false,
}: {
  story: TextStory;
  preview?: boolean;
}) {
  const chapterTrack = useRef<HTMLDivElement>(null);
  const [activeChapter, setActiveChapter] = useState(0);
  const [preferences, setPreferences] = useState(defaultPreferences);
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    setPreferences(readPreferences());
    try {
      const savedChapter = Number.parseInt(
        window.localStorage.getItem(`danivix-reader-chapter:${story.id}`) ?? "",
        10,
      );
      if (Number.isFinite(savedChapter)) {
        setActiveChapter(
          Math.min(
            Math.max(savedChapter, 0),
            Math.max(0, story.chapters.length - 1),
          ),
        );
      }
    } catch {
      // Reader remains usable when browser storage is unavailable.
    }
  }, [story.id, story.chapters.length]);

  useEffect(() => {
    try {
      window.localStorage.setItem(preferenceKey, JSON.stringify(preferences));
      window.localStorage.setItem(
        `danivix-reader-chapter:${story.id}`,
        String(activeChapter),
      );
    } catch {
      // Preferences and progress are best effort and never block reading.
    }
  }, [activeChapter, preferences, story.id]);

  function updatePreference<Key extends keyof ReaderPreferences>(
    key: Key,
    value: ReaderPreferences[Key],
  ) {
    setPreferences((current) => ({ ...current, [key]: value }));
  }

  function openChapter(index: number) {
    const lastIndex = Math.max(0, story.chapters.length - 1);
    const nextIndex = Math.min(Math.max(index, 0), lastIndex);
    const track = chapterTrack.current;
    setActiveChapter(nextIndex);
    if (!track) return;
    const reduceMotion =
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;
    track.scrollTo({
      left: track.clientWidth * nextIndex,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }

  function trackChapter(event: UIEvent<HTMLDivElement>) {
    const track = event.currentTarget;
    if (!track.clientWidth) return;
    const index = Math.round(track.scrollLeft / track.clientWidth);
    setActiveChapter(
      Math.min(Math.max(index, 0), Math.max(0, story.chapters.length - 1)),
    );
  }

  function turnWithKeyboard(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowRight" || event.key === "PageDown") {
      event.preventDefault();
      openChapter(activeChapter + 1);
    }
    if (event.key === "ArrowLeft" || event.key === "PageUp") {
      event.preventDefault();
      openChapter(activeChapter - 1);
    }
    if (event.key === "Home") {
      event.preventDefault();
      openChapter(0);
    }
    if (event.key === "End") {
      event.preventDefault();
      openChapter(story.chapters.length - 1);
    }
  }

  const chapterCount = story.chapters.length;
  const progress = chapterCount
    ? Math.round(((activeChapter + 1) / chapterCount) * 100)
    : 0;
  const readerStyle = {
    "--reader-font-size":
      preferences.fontSize === "small"
        ? "1rem"
        : preferences.fontSize === "large"
          ? "1.3rem"
          : "1.15rem",
    "--reader-line-height":
      preferences.lineHeight === "compact"
        ? "1.65"
        : preferences.lineHeight === "relaxed"
          ? "2.05"
          : "1.85",
    "--reader-copy-width":
      preferences.width === "narrow"
        ? "38rem"
        : preferences.width === "wide"
          ? "54rem"
          : "48rem",
  } as CSSProperties;
  return (
    <article className="manuscript">
      {preview ? (
        <div className="manuscript__preview-label">
          <span className="eyebrow">PRIVATE PREVIEW</span>
          <span>Only you can see this draft edition.</span>
        </div>
      ) : null}

      <div
        className={`book-reader book-reader--theme-${preferences.theme} book-reader--font-${preferences.fontFamily} book-reader--align-${preferences.alignment}`}
        style={readerStyle}
      >
        <header className="book-reader__identity">
          <div className="book-reader__cover">
            {story.coverUrl ? (
              <MediaArtwork src={story.coverUrl} alt={`${story.title} cover`} />
            ) : (
              <div
                className="book-reader__cover-placeholder"
                aria-hidden="true"
              >
                <span>D</span>
              </div>
            )}
          </div>
          <div className="book-reader__identity-copy">
            <span className="eyebrow">
              {story.genreName || "ORIGINAL STORY"}
            </span>
            <h1>{story.title}</h1>
            <p>{story.synopsis}</p>
            {story.ownerProfileId ? (
              <Link href={`/creators/${story.ownerProfileId}`}>
                By {story.ownerName}
              </Link>
            ) : (
              <span>By {story.ownerName}</span>
            )}
          </div>
        </header>

        <div className="book-reader__pages">
          <div className="book-reader__toolbar" aria-label="Reader controls">
            <div className="book-reader__chapter-actions">
              <button
                type="button"
                className="reader-control"
                disabled={activeChapter <= 0}
                onClick={() => openChapter(activeChapter - 1)}
              >
                Previous
              </button>
              <span>{progress}% read</span>
              <button
                type="button"
                className="reader-control"
                disabled={activeChapter >= chapterCount - 1}
                onClick={() => openChapter(activeChapter + 1)}
              >
                Next
              </button>
            </div>
            <button
              type="button"
              className="reader-control reader-control--settings"
              aria-expanded={settingsOpen}
              aria-controls="reader-settings"
              onClick={() => setSettingsOpen((value) => !value)}
            >
              Reading settings
            </button>
          </div>
          {settingsOpen ? (
            <section
              id="reader-settings"
              className="reader-settings"
              aria-label="Reading settings"
            >
              <label>
                <span>Text size</span>
                <select
                  value={preferences.fontSize}
                  onChange={(event) =>
                    updatePreference(
                      "fontSize",
                      event.target.value as ReaderPreferences["fontSize"],
                    )
                  }
                >
                  <option value="small">Small</option>
                  <option value="medium">Medium</option>
                  <option value="large">Large</option>
                </select>
              </label>
              <label>
                <span>Line spacing</span>
                <select
                  value={preferences.lineHeight}
                  onChange={(event) =>
                    updatePreference(
                      "lineHeight",
                      event.target.value as ReaderPreferences["lineHeight"],
                    )
                  }
                >
                  <option value="compact">Compact</option>
                  <option value="comfortable">Comfortable</option>
                  <option value="relaxed">Relaxed</option>
                </select>
              </label>
              <label>
                <span>Typeface</span>
                <select
                  value={preferences.fontFamily}
                  onChange={(event) =>
                    updatePreference(
                      "fontFamily",
                      event.target.value as ReaderPreferences["fontFamily"],
                    )
                  }
                >
                  <option value="serif">Book serif</option>
                  <option value="outfit">Outfit</option>
                </select>
              </label>
              <label>
                <span>Reading width</span>
                <select
                  value={preferences.width}
                  onChange={(event) =>
                    updatePreference(
                      "width",
                      event.target.value as ReaderPreferences["width"],
                    )
                  }
                >
                  <option value="narrow">Narrow</option>
                  <option value="comfortable">Comfortable</option>
                  <option value="wide">Wide</option>
                </select>
              </label>
              <label>
                <span>Alignment</span>
                <select
                  value={preferences.alignment}
                  onChange={(event) =>
                    updatePreference(
                      "alignment",
                      event.target.value as ReaderPreferences["alignment"],
                    )
                  }
                >
                  <option value="left">Left</option>
                  <option value="justify">Justified</option>
                </select>
              </label>
              <fieldset>
                <legend>Reading theme</legend>
                {(["light", "sepia", "dark"] as ReaderTheme[]).map((theme) => (
                  <label key={theme}>
                    <input
                      type="radio"
                      name={`reader-theme-${story.id}`}
                      value={theme}
                      checked={preferences.theme === theme}
                      onChange={() => updatePreference("theme", theme)}
                    />
                    {theme[0].toUpperCase() + theme.slice(1)}
                  </label>
                ))}
              </fieldset>
            </section>
          ) : null}
          <div className="book-reader__navigation">
            <label>
              <span className="sr-only">Open chapter</span>
              <select
                aria-label="Open chapter"
                disabled={!chapterCount}
                value={activeChapter}
                onChange={(event) => openChapter(Number(event.target.value))}
              >
                {story.chapters.map((chapter, index) => (
                  <option key={chapter.id} value={index}>
                    Chapter {index + 1} · {chapter.title}
                  </option>
                ))}
              </select>
            </label>
            <div className="book-reader__live">
              <span aria-live="polite">
                {chapterCount
                  ? `Chapter ${activeChapter + 1} of ${chapterCount}`
                  : "No chapters yet"}
              </span>
              {!preview && story.chapters[activeChapter] ? (
                <ReaderPresence
                  storyId={story.id}
                  chapterId={story.chapters[activeChapter].id}
                />
              ) : null}
            </div>
          </div>

          {chapterCount ? (
            <div
              ref={chapterTrack}
              className="book-reader__track"
              aria-label="Story chapters"
              onKeyDown={turnWithKeyboard}
              onScroll={trackChapter}
              tabIndex={0}
            >
              {story.chapters.map((chapter, index) => (
                <section
                  className="book-reader__chapter"
                  key={chapter.id}
                  aria-labelledby={`chapter-${chapter.id}`}
                >
                  <div className="book-reader__chapter-copy">
                    <span className="eyebrow">CHAPTER {index + 1}</span>
                    <h2 id={`chapter-${chapter.id}`}>{chapter.title}</h2>
                    {chapter.content
                      .split(/\n{2,}/u)
                      .map((paragraph, paragraphIndex) => (
                        <p key={`${chapter.id}-${paragraphIndex}`}>
                          {paragraph}
                        </p>
                      ))}
                  </div>
                  <footer>
                    <span>DANIVIX</span>
                    <span>{index + 1}</span>
                  </footer>
                </section>
              ))}
            </div>
          ) : (
            <div className="book-reader__empty">
              This edition does not have a chapter yet.
            </div>
          )}

          <div className="book-reader__footer">
            {chapterCount > 1 ? (
              <p className="book-reader__hint">
                Swipe or scroll sideways to turn chapters. Arrow keys also work.
              </p>
            ) : (
              <span />
            )}
            {!preview ? (
              <StoryEngagement
                storyId={story.id}
                storyTitle={story.title}
                storyCoverUrl={story.coverUrl}
                ownerProfileId={story.ownerProfileId}
                ownerUserId={story.ownerUserId}
              />
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
}
