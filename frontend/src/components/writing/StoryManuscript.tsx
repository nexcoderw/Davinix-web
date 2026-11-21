import { MediaArtwork } from "@/components/catalog/MediaArtwork";
import type { TextStory } from "@/lib/writing/types";
import Link from "next/link";
import { StoryEngagement } from "@/components/story/StoryEngagement";

export function StoryManuscript({
  story,
  preview = false,
}: {
  story: TextStory;
  preview?: boolean;
}) {
  return (
    <article className="manuscript">
      <header className="manuscript__header">
        {preview && <span className="eyebrow">PRIVATE PREVIEW</span>}
        {story.coverUrl && (
          <div className="manuscript__cover">
            <MediaArtwork src={story.coverUrl} alt={`${story.title} cover`} />
          </div>
        )}
        <span className="eyebrow">{story.genreName || "ORIGINAL STORY"}</span>
        <h1>{story.title}</h1>
        <p>{story.synopsis}</p>
        {story.ownerProfileId ? (
          <Link href={`/creators/${story.ownerProfileId}`}>
            By {story.ownerName}
          </Link>
        ) : (
          <span>By {story.ownerName}</span>
        )}
      </header>
      <div className="manuscript__chapters">
        {story.chapters.map((chapter, index) => (
          <section key={chapter.id} aria-labelledby={`chapter-${chapter.id}`}>
            <span className="eyebrow">CHAPTER {index + 1}</span>
            <h2 id={`chapter-${chapter.id}`}>{chapter.title}</h2>
            {chapter.content
              .split(/\n{2,}/u)
              .map((paragraph, paragraphIndex) => (
                <p key={`${chapter.id}-${paragraphIndex}`}>{paragraph}</p>
              ))}
          </section>
        ))}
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
