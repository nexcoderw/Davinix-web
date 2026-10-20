import Link from "next/link";
import { notFound } from "next/navigation";
import { MoviePlayer } from "@/components/playback/MoviePlayer";
import { CatalogError, getMovieDetail } from "@/lib/catalog/api";

export const dynamic = "force-dynamic";

export default async function WatchPage({
  params,
}: {
  params: Promise<{ movieId: string }>;
}) {
  const { movieId } = await params;
  try {
    const movie = await getMovieDetail(movieId);
    return (
      <main className="watch-page">
        <header className="watch-header">
          <div>
            <span className="eyebrow">NOW WATCHING</span>
            <h1>{movie.title}</h1>
          </div>
          <Link
            className="button button--secondary button--compact"
            href={`/movies/${movie.id}`}
          >
            Back to details
          </Link>
        </header>
        <section
          className="player-frame"
          aria-label={`${movie.title} playback`}
        >
          {movie.isPlayable ? (
            <MoviePlayer
              movieId={movie.id}
              title={movie.title}
              poster={movie.backdropUrl || movie.posterUrl}
            />
          ) : (
            <div className="player-message">
              <h2>Playback is not ready.</h2>
              <p>This title is published, but it has no ready stream yet.</p>
            </div>
          )}
        </section>
      </main>
    );
  } catch (error) {
    if (error instanceof CatalogError && error.kind === "notFound") notFound();
    throw error;
  }
}
