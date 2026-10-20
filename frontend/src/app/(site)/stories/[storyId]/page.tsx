import Link from "next/link";
import { notFound } from "next/navigation";
import { MediaArtwork } from "@/components/catalog/MediaArtwork";
import { Icon } from "@/components/icons/Icon";
import {
  CatalogError,
  getMovieDetail,
  getStoryDetail,
} from "@/lib/catalog/api";

export const dynamic = "force-dynamic";

export default async function StoryDetailPage({
  params,
}: {
  params: Promise<{ storyId: string }>;
}) {
  const { storyId } = await params;
  try {
    const story = await getStoryDetail(storyId);
    const movie = await getMovieDetail(story.movieId);
    return (
      <main className="story-detail">
        <div className="story-detail__art" aria-hidden="true">
          <MediaArtwork src={movie.backdropUrl || movie.posterUrl} alt="" />
          <div className="detail-backdrop__scrim" />
        </div>
        <div className="story-detail__content">
          <span className="eyebrow">
            INTERACTIVE STORY · VERSION {story.version}
          </span>
          <h1>{story.title}</h1>
          <p>{story.description}</p>
          <p className="detail-meta">
            {story.estimatedDurationMinutes
              ? `About ${story.estimatedDurationMinutes} minutes`
              : "Duration varies by your choices"}{" "}
            · {story.characters.length} playable{" "}
            {story.characters.length === 1 ? "character" : "characters"}
          </p>
          <div className="button-row">
            <Link
              className="button button--primary"
              href={`/stories/${story.id}/read`}
            >
              <Icon name="play" /> Begin journey
            </Link>
            <Link
              className="button button--secondary"
              href={`/movies/${movie.id}`}
            >
              View title details
            </Link>
          </div>
          {story.characters.length > 0 && (
            <section className="story-cast" aria-labelledby="cast-heading">
              <h2 id="cast-heading">Choose who you become</h2>
              <div className="character-grid character-grid--static">
                {story.characters.map((character) => (
                  <article className="character-card" key={character.id}>
                    <MediaArtwork
                      src={character.imageUrl}
                      alt={character.name}
                    />
                    <strong>{character.name}</strong>
                    <span>{character.role || character.description}</span>
                  </article>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
    );
  } catch (error) {
    if (error instanceof CatalogError && error.kind === "notFound") notFound();
    throw error;
  }
}
