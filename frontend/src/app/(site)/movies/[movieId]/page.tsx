import Link from "next/link";
import { notFound } from "next/navigation";
import { cinematicArtwork } from "@/components/catalog/cinematicArtwork";
import { MediaArtwork } from "@/components/catalog/MediaArtwork";
import { MovieCard } from "@/components/catalog/MovieCard";
import { Icon } from "@/components/icons/Icon";
import { WatchlistButton } from "@/components/platform/WatchlistButton";
import {
  CatalogError,
  getExploreCatalog,
  getMovieDetail,
  getMovieStory,
  getSeriesSeasons,
} from "@/lib/catalog/api";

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
    const [movie, explore] = await Promise.all([
      getMovieDetail(movieId),
      getExploreCatalog(),
    ]);
    const [story, seasons] = await Promise.all([
      movie.isInteractive ? getMovieStory(movie.id) : Promise.resolve(null),
      movie.contentType === "series"
        ? getSeriesSeasons(movie.id)
        : Promise.resolve([]),
    ]);
    const facts = [
      movie.releaseDate ? new Date(movie.releaseDate).getUTCFullYear() : null,
      duration(movie.durationSeconds),
      movie.ageRating,
      movie.genres.map((genre) => genre.name).join(", "),
    ].filter(Boolean);
    const fallbackArtwork = cinematicArtwork(
      movie.contentType === "series" ? 3 : 0,
    );
    const recommendations = [
      ...explore.recommended,
      ...explore.featured,
      ...explore.recent,
    ]
      .filter(
        (item, index, items) =>
          item.id !== movie.id &&
          items.findIndex((other) => other.id === item.id) === index,
      )
      .slice(0, 5);

    return (
      <main className={`viewing-detail viewing-detail--${movie.contentType}`}>
        <section className="viewing-hero" aria-labelledby="viewing-title">
          <div className="viewing-hero__art" aria-hidden="true">
            <MediaArtwork
              src={movie.backdropUrl || movie.posterUrl || fallbackArtwork}
              alt=""
            />
            <div className="viewing-hero__shade" />
          </div>
          <div className="viewing-hero__content">
            <span className="eyebrow">
              {movie.contentType === "series"
                ? "DANIVIX SERIES"
                : movie.sourceType === "original"
                  ? "DANIVIX ORIGINAL"
                  : "CREATOR RELEASE"}
            </span>
            <h1 id="viewing-title">{movie.title}</h1>
            <p className="viewing-meta">{facts.join(" · ")}</p>
            <p className="viewing-synopsis">
              {movie.synopsis || "No synopsis is available for this title."}
            </p>
            <div className="viewing-actions">
              {movie.isPlayable ? (
                <Link
                  className="button button--primary"
                  href={`/movies/${movie.id}/watch`}
                >
                  <Icon name="play" />
                  {movie.contentType === "series" ? "Watch S1 E1" : "Watch Now"}
                </Link>
              ) : (
                <span className="availability-label">
                  Playback is not ready yet
                </span>
              )}
              {story ? (
                <Link
                  className="button button--secondary"
                  href={`/stories/${story.id}`}
                >
                  <Icon name="film" /> Enter the Movie
                </Link>
              ) : null}
              <WatchlistButton movieId={movie.id} compact />
              <Link
                className="viewing-community-link"
                href={`/movies/${movie.id}/community`}
              >
                Ratings & discussion
              </Link>
            </div>
          </div>
        </section>

        {movie.contentType === "series" ? (
          <section
            className="series-browser"
            aria-labelledby="episodes-heading"
          >
            <div className="series-browser__tabs">
              <strong id="episodes-heading">Episodes</strong>
              <span>About</span>
              <span>Cast</span>
              <span>Related</span>
              <span className="series-browser__season">
                Season {seasons[0]?.number ?? 1}
              </span>
            </div>
            {seasons.flatMap((season) =>
              season.episodes.map((episode, index) => (
                <article className="episode-row" key={episode.id}>
                  <span className="episode-row__number">{episode.number}</span>
                  <div className="episode-row__art">
                    <MediaArtwork
                      src={episode.thumbnailUrl || cinematicArtwork(index, 1)}
                      alt=""
                    />
                    <Icon name="play" />
                  </div>
                  <div>
                    <h2>{episode.title}</h2>
                    <p>
                      {episode.description ||
                        "Episode details are coming soon."}
                    </p>
                  </div>
                  <span>{duration(episode.durationSeconds)}</span>
                  {movie.isPlayable ? (
                    <Link
                      className="button button--primary button--compact"
                      href={`/movies/${movie.id}/watch`}
                    >
                      Watch
                    </Link>
                  ) : null}
                </article>
              )),
            )}
            {!seasons.some((season) => season.episodes.length) ? (
              <div className="platform-empty">
                No published episodes are available yet.
              </div>
            ) : null}
          </section>
        ) : (
          <section className="movie-detail-lower">
            {movie.creatorName ? (
              <div className="detail-creator">
                <span className="eyebrow">FEATURED CREATOR</span>
                {movie.creatorProfileId ? (
                  <Link href={`/creators/${movie.creatorProfileId}`}>
                    {movie.creatorName}
                  </Link>
                ) : (
                  <strong>{movie.creatorName}</strong>
                )}
              </div>
            ) : null}
            {recommendations.length ? (
              <section aria-labelledby="recommendations-heading">
                <h2 id="recommendations-heading">You May Also Like</h2>
                <div className="recommendation-strip">
                  {recommendations.map((title, index) => (
                    <MovieCard
                      key={title.id}
                      title={title}
                      variant="landscape"
                      artworkOverride={
                        title.backdropUrl ||
                        title.posterUrl ||
                        cinematicArtwork(index)
                      }
                    />
                  ))}
                </div>
              </section>
            ) : null}
          </section>
        )}
      </main>
    );
  } catch (error) {
    if (error instanceof CatalogError && error.kind === "notFound") notFound();
    throw error;
  }
}
