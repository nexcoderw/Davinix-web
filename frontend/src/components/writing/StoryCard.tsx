import Link from "next/link";
import { MediaArtwork } from "@/components/catalog/MediaArtwork";
import type { TextStory } from "@/lib/writing/types";

function publishedLabel(story: TextStory): string {
  if (!story.publishedAt) return "Draft";
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(story.publishedAt));
}

export function StoryCard({ story }: { story: TextStory }) {
  const author = story.ownerName || "DANIVIX author";
  return (
    <Link className="story-discovery-card" href={`/stories/read/${story.id}`}>
      <div className="story-discovery-card__art">
        <MediaArtwork src={story.coverUrl} alt={`${story.title} cover`} />
        <span className="story-discovery-card__badge">Read story</span>
      </div>
      <div className="story-discovery-card__copy">
        <div className="story-discovery-card__heading">
          <h3>{story.title}</h3>
          <span aria-label={`${story.chapters.length} chapters`}>
            {story.chapters.length} ch.
          </span>
        </div>
        <p>
          {[story.genreName, author].filter(Boolean).join(" · ") ||
            "DANIVIX original"}
        </p>
        <small>{publishedLabel(story)}</small>
        {story.synopsis ? <div>{story.synopsis}</div> : null}
      </div>
    </Link>
  );
}

export function StoryGrid({
  stories,
  label = "Stories",
}: {
  stories: TextStory[];
  label?: string;
}) {
  return (
    <div className="story-discovery-grid" aria-label={label}>
      {stories.map((story) => (
        <StoryCard key={story.id} story={story} />
      ))}
    </div>
  );
}
