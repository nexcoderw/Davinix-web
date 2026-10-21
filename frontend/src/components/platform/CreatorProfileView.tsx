"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { MediaArtwork } from "@/components/catalog/MediaArtwork";
import { MovieCard } from "@/components/catalog/MovieCard";
import { parseMovie } from "@/lib/catalog/api";
import type { CatalogTitle } from "@/lib/catalog/types";
import {
  platformRequest,
  PlatformError,
  resultList,
} from "@/lib/platform/client";
import type { CreatorProfile } from "@/lib/platform/types";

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
      <main className="platform-page">
        <div className="platform-state platform-state--error" role="alert">
          {error}
        </div>
      </main>
    );
  if (!profile)
    return (
      <main className="platform-page">
        <div className="platform-state">Loading creator…</div>
      </main>
    );

  return (
    <main className="platform-page">
      <header className="creator-profile-hero">
        <MediaArtwork
          src={profile.cover_url}
          alt=""
          className="creator-profile-hero__cover"
        />
        <div className="creator-profile-hero__content">
          <MediaArtwork
            src={profile.avatar_url}
            alt={profile.display_name}
            className="creator-profile-hero__avatar"
          />
          <div>
            <span className="eyebrow">
              {profile.is_verified ? "VERIFIED CREATOR" : "CREATOR"}
            </span>
            <h1>{profile.display_name || profile.username}</h1>
            <p>
              @{profile.username}
              {profile.public_region ? ` · ${profile.public_region}` : ""}
            </p>
            <p>
              {profile.biography || "This creator has not added a biography."}
            </p>
          </div>
          <button
            className={
              profile.is_following
                ? "button button--secondary"
                : "button button--primary"
            }
            onClick={() => void toggleFollow()}
          >
            {profile.is_following ? "Following" : "Follow"}
          </button>
        </div>
        <div className="creator-stats">
          <Link href={`/creators/${profile.id}/followers`}>
            <strong>{profile.follower_count}</strong>
            <span>Followers</span>
          </Link>
          <Link href={`/creators/${profile.id}/following`}>
            <strong>{profile.following_count}</strong>
            <span>Following</span>
          </Link>
          <div>
            <strong>{profile.published_movie_count}</strong>
            <span>Movies</span>
          </div>
        </div>
      </header>
      {error ? (
        <div className="form-error" role="alert">
          {error}
        </div>
      ) : null}
      <section className="platform-section">
        <div className="platform-section__heading">
          <div>
            <span className="eyebrow">FILMOGRAPHY</span>
            <h2>Published movies</h2>
          </div>
        </div>
        {movies.length ? (
          <div className="catalog-grid">
            {movies.map((movie) => (
              <MovieCard key={movie.id} title={movie} />
            ))}
          </div>
        ) : (
          <div className="platform-empty">No published movies yet.</div>
        )}
      </section>
    </main>
  );
}
