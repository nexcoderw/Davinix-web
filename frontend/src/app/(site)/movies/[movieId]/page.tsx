import Link from "next/link";
import { notFound } from "next/navigation";
import { MediaArtwork } from "@/components/catalog/MediaArtwork";
import { Icon } from "@/components/icons/Icon";
import { CatalogError, getMovieDetail, getMovieStory } from "@/lib/catalog/api";

export const dynamic = "force-dynamic";

function duration(seconds: number | null): string | null {
  if (!seconds) return null;
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.round((seconds % 3600) / 60);
  return hours ? `${hours}h ${minutes}m` : `${minutes}m`;
}

export default async function MovieDetailPage({
  params,
}: {
  params: Promise<{ movieId: string }>;
}) {
  const { movieId } = await params;
  try {
    const movie = await getMovieDetail(movieId);
    const story = movie.isInteractive ? await getMovieStory(movie.id) : null;
    const facts = [
      movie.releaseDate ? new Date(movie.releaseDate).getUTCFullYear() : null,
      duration(movie.durationSeconds),
      movie.ageRating,
      movie.genres.map((genre) => genre.name).join(", "),
    ].filter(Boolean);
    return (
      <main className="detail-page">
        <div className="detail-backdrop" aria-hidden="true">
          <MediaArtwork src={movie.backdropUrl || movie.posterUrl} alt="" />
          <div className="detail-backdrop__scrim" />
        </div>
        <div className="detail-layout">
          <div className="detail-poster">
            <MediaArtwork src={movie.posterUrl} alt={`${movie.title} poster`} />
          </div>
          <article className="detail-copy">
            <span className="eyebrow">
              {movie.sourceType === "original"
                ? "DANIVIX ORIGINAL"
                : "CREATOR RELEASE"}
            </span>
            <h1>{movie.title}</h1>
            <p className="detail-meta">{facts.join(" · ")}</p>
            <p className="detail-synopsis">
              {movie.synopsis || "No synopsis is available for this title."}
            </p>
            {movie.creatorName && (
              <p className="detail-credit">
                Created by <strong>{movie.creatorName}</strong>
              </p>
            )}
            <div className="button-row">
              {movie.isPlayable ? (
                <Link
                  className="button button--primary"
                  href={`/movies/${movie.id}/watch`}
                >
                  <Icon name="play" /> Watch now
                </Link>
              ) : (
                <span className="availability-label">
                  Playback is not ready yet
                </span>
              )}
              {story && (
                <Link
                  className="button button--secondary"
                  href={`/stories/${story.id}`}
                >
                  Enter interactive story <Icon name="arrow" />
                </Link>
              )}
            </div>
          </article>
        </div>
      </main>
    );
  } catch (error) {
    if (error instanceof CatalogError && error.kind === "notFound") notFound();
    throw error;
  }
}
