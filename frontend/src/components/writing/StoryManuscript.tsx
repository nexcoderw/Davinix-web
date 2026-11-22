"use client";

import Link from "next/link";
import { useRef, useState, type KeyboardEvent, type UIEvent } from "react";
import { MediaArtwork } from "@/components/catalog/MediaArtwork";
import { ReaderPresence } from "@/components/story/ReaderPresence";
import { StoryEngagement } from "@/components/story/StoryEngagement";
import type { TextStory } from "@/lib/writing/types";

export function StoryManuscript({
  story,
  preview = false,
}: {
  story: TextStory;
  preview?: boolean;
}) {
  const chapterTrack = useRef<HTMLDivElement>(null);
  const [activeChapter, setActiveChapter] = useState(0);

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
  return (
    <article className="manuscript">
      {preview ? (
        <div className="manuscript__preview-label">
          <span className="eyebrow">PRIVATE PREVIEW</span>
          <span>Only you can see this draft edition.</span>
        </div>
      ) : null}

      <div className="book-reader">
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

          {chapterCount > 1 ? (
            <p className="book-reader__hint">
              Swipe or scroll sideways to turn chapters. Arrow keys also work.
            </p>
          ) : null}
        </div>
      </div>

      {!preview ? (
        <StoryEngagement
          storyId={story.id}
          storyTitle={story.title}
          ownerProfileId={story.ownerProfileId}
          ownerUserId={story.ownerUserId}
        />
      ) : null}
    </article>
  );
}
