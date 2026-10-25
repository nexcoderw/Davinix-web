"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getOwnedTextStory } from "@/lib/writing/client";
import type { TextStory } from "@/lib/writing/types";
import { StoryManuscript } from "./StoryManuscript";

export function StoryPreview({ storyId }: { storyId: string }) {
  const [story, setStory] = useState<TextStory | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    void getOwnedTextStory(storyId)
      .then(setStory)
      .catch(() => setError("The private preview could not be loaded."));
  }, [storyId]);
  if (error)
    return (
      <div className="reader-status" role="alert">
        {error}
      </div>
    );
  if (!story)
    return <div className="reader-status">Preparing your private preview…</div>;
  return (
    <>
      <div className="preview-toolbar">
        <Link
          className="button button--secondary"
          href={`/stories/manage/${story.id}`}
        >
          Back to editor
        </Link>
        <span>Only you can see this draft preview.</span>
      </div>
      <StoryManuscript story={story} preview />
    </>
  );
}
