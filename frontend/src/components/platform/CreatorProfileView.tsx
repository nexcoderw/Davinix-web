"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { MediaArtwork } from "@/components/catalog/MediaArtwork";
import { cinematicArtwork } from "@/components/catalog/cinematicArtwork";
import { Icon } from "@/components/icons/Icon";
import { parseMovie } from "@/lib/catalog/api";
import type { CatalogTitle } from "@/lib/catalog/types";
import {
  platformRequest,
  PlatformError,
  resultList,
} from "@/lib/platform/client";
import type { CreatorProfile } from "@/lib/platform/types";

function count(value: number): string {
  return new Intl.NumberFormat("en", { notation: "compact" }).format(value);
}

function duration(movie: CatalogTitle): string {
  return movie.durationSeconds
    ? `${Math.max(1, Math.round(movie.durationSeconds / 60))} min`
    : "Film";
}

export function CreatorProfileView({ profileId }: { profileId: string }) {
  const [profile, setProfile] = useState<CreatorProfile | null>(null);
  const [movies, setMovies] = useState<CatalogTitle[]>([]);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const [profileValue, movieValue] = await Promise.all([
        platformRequest<CreatorProfile>(`creators/${profileId}`),
        platformRequest<unknown>(`creators/${profileId}/movies?page_size=50`),
      ]);
      setProfile(profileValue);
      setMovies(
        resultList<unknown>(movieValue)
          .map(parseMovie)
          .filter((movie): movie is CatalogTitle => movie !== null),
      );
    } catch (reason) {
      setError(
        reason instanceof PlatformError
          ? reason.message
          : "This creator could not be loaded.",
      );
    }
  }, [profileId]);

  useEffect(() => void load(), [load]);

  async function toggleFollow() {
    if (!profile) return;
    setError("");
    try {
      await platformRequest<void>(`creators/${profile.id}/follow`, {
        method: profile.is_following ? "DELETE" : "POST",
        ...(profile.is_following
          ? {}
          : { body: "{}", headers: { "content-type": "application/json" } }),
      });
      setProfile({
        ...profile,
        is_following: !profile.is_following,
        follower_count:
          profile.follower_count + (profile.is_following ? -1 : 1),
      });
    } catch (reason) {
      setError(
        reason instanceof PlatformError
          ? reason.message
          : "Follow status could not be changed.",
      );
    }
  }

  if (error && !profile)
    return (
      <main className="profile-page">
        <div className="platform-state platform-state--error" role="alert">
          {error}
        </div>
      </main>
    );
  if (!profile)
    return (
      <main className="profile-page">
        <div className="platform-state">Loading creator…</div>
      </main>
    );

  const avatar = profile.avatar_url || cinematicArtwork(0);
  const cover = profile.cover_url || cinematicArtwork(1);
  const featured = movies[0];

  return (
    <main className="profile-page">
      <section className="public-profile">
        <div className="public-profile__cover">
          <MediaArtwork src={cover} alt="" />
        </div>
        <div className="public-profile__identity">
          <MediaArtwork
            className="public-profile__avatar"
            src={avatar}
            alt={profile.display_name}
          />
          <div>
            <h1>{profile.display_name || profile.username}</h1>
            <span>
              @{profile.username}
              {profile.is_verified ? " · Verified" : ""}
            </span>
            <p>
              {profile.biography || "This creator has not added a biography."}
            </p>
          </div>
          <div className="public-profile__actions">
            <button
              className={
                profile.is_following
                  ? "button button--secondary button--compact"
                  : "button button--primary button--compact"
              }
              onClick={() => void toggleFollow()}
            >
              <Icon name="user" />
              {profile.is_following ? "Following" : "Follow"}
            </button>
            <Link
              className="button button--secondary button--compact"
              href="/community"
            >
              ◯ Message
            </Link>
          </div>
        </div>
        <div className="public-profile__stats">
          <div>
            <strong>{profile.published_movie_count}</strong>
            <span>Films</span>
          </div>
          <Link href={`/creators/${profile.id}/followers`}>
            <strong>{count(profile.follower_count)}</strong>
            <span>Followers</span>
          </Link>
          <Link href={`/creators/${profile.id}/following`}>
            <strong>{count(profile.following_count)}</strong>
            <span>Following</span>
          </Link>
        </div>
        <nav
          className="public-profile__tabs"
          aria-label="Creator profile sections"
        >
          <a className="is-active" href="#films">
            Films
          </a>
          <a href="#about">About</a>
          <a href="#playlists">Playlists</a>
        </nav>
        {error ? (
          <p className="form-error" role="alert">
            {error}
          </p>
        ) : null}
        <section id="films" className="public-profile__films">
          {featured ? (
            <>
              <Link className="featured-film" href={`/movies/${featured.id}`}>
                <MediaArtwork
                  src={
                    featured.backdropUrl ||
                    featured.posterUrl ||
                    cinematicArtwork(2)
                  }
                  alt={featured.title}
                />
                <span className="featured-film__play">
                  <Icon name="play" />
                </span>
                <span className="featured-film__duration">
                  {duration(featured)}
                </span>
              </Link>
              <div className="featured-film__copy">
                <small>FEATURED FILM</small>
                <h2>{featured.title}</h2>
                <p>{featured.synopsis}</p>
                <span>
                  {featured.releaseDate
                    ? new Date(featured.releaseDate).toLocaleDateString("en", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })
                    : "Coming soon"}
                </span>
              </div>
            </>
          ) : (
            <div className="profile-dashboard__empty">
              <div>
                <Icon name="film" />
                <p>No published movies yet.</p>
              </div>
            </div>
          )}
        </section>
        {movies.length > 1 ? (
          <div className="public-profile__film-grid">
            {movies.slice(1, 4).map((movie, index) => (
              <Link href={`/movies/${movie.id}`} key={movie.id}>
                <div>
                  <MediaArtwork
                    src={
                      movie.backdropUrl ||
                      movie.posterUrl ||
                      cinematicArtwork(index + 1)
                    }
                    alt={movie.title}
                  />
                  <span>{duration(movie)}</span>
                </div>
                <strong>{movie.title}</strong>
                <small>
                  {movie.releaseDate
                    ? new Date(movie.releaseDate).getUTCFullYear()
                    : "Coming soon"}
                </small>
              </Link>
            ))}
          </div>
        ) : null}
      </section>
    </main>
  );
}
