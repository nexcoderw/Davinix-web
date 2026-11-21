"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { MediaArtwork } from "@/components/catalog/MediaArtwork";
import { cinematicArtwork } from "@/components/catalog/cinematicArtwork";
import { Icon } from "@/components/icons/Icon";
import { parseTextStory } from "@/lib/writing/parser";
import type { TextStory } from "@/lib/writing/types";
import {
  platformRequest,
  PlatformError,
  resultList,
} from "@/lib/platform/client";
import type { CreatorProfile } from "@/lib/platform/types";

function count(value: number): string {
  return new Intl.NumberFormat("en", { notation: "compact" }).format(value);
}

export function CreatorProfileView({ profileId }: { profileId: string }) {
  const [profile, setProfile] = useState<CreatorProfile | null>(null);
  const [stories, setStories] = useState<TextStory[]>([]);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const [profileValue, storyValue] = await Promise.all([
        platformRequest<CreatorProfile>(`creators/${profileId}`),
        platformRequest<unknown>(`creators/${profileId}/stories?page_size=50`),
      ]);
      setProfile(profileValue);
      setStories(
        resultList<unknown>(storyValue)
          .map(parseTextStory)
          .filter((story): story is TextStory => story !== null),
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

  async function shareProfile() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({
          title:
            profile?.display_name || profile?.username || "DANIVIX profile",
          url,
        });
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        setError("Profile link copied.");
      } else {
        setError("Sharing is not supported by this browser.");
      }
    } catch (reason) {
      if ((reason as { name?: string }).name !== "AbortError") {
        setError("This profile could not be shared.");
      }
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
  const featured = stories[0];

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
              href={`/messages?recipient=${profile.user_id}`}
            >
              ◯ Message
            </Link>
            <button
              className="button button--secondary button--compact"
              type="button"
              onClick={() => void shareProfile()}
            >
              Share
            </button>
          </div>
        </div>
        <div className="public-profile__stats">
          <div>
            <strong>{profile.published_story_count}</strong>
            <span>Stories</span>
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
          <a className="is-active" href="#stories">
            Stories
          </a>
          <a href="#about">About</a>
          <a href="#followers">Readers</a>
        </nav>
        {error ? (
          <p className="form-error" role="alert">
            {error}
          </p>
        ) : null}
        <section id="stories" className="public-profile__films">
          {featured ? (
            <>
              <Link
                className="featured-film"
                href={`/stories/read/${featured.id}`}
              >
                <MediaArtwork
                  src={featured.coverUrl || cinematicArtwork(2)}
                  alt={featured.title}
                />
                <span className="featured-film__play">
                  <Icon name="library" />
                </span>
                <span className="featured-film__duration">
                  {featured.chapters.length} chapters
                </span>
              </Link>
              <div className="featured-film__copy">
                <small>FEATURED STORY</small>
                <h2>{featured.title}</h2>
                <p>{featured.synopsis}</p>
                <span>{featured.genreName || "Original story"}</span>
              </div>
            </>
          ) : (
            <div className="profile-dashboard__empty">
              <div>
                <Icon name="library" />
                <p>No published stories yet.</p>
              </div>
            </div>
          )}
        </section>
        {stories.length > 1 ? (
          <div className="public-profile__film-grid">
            {stories.slice(1).map((story, index) => (
              <Link href={`/stories/read/${story.id}`} key={story.id}>
                <div>
                  <MediaArtwork
                    src={story.coverUrl || cinematicArtwork(index + 1)}
                    alt={story.title}
                  />
                  <span>{story.chapters.length} chapters</span>
                </div>
                <strong>{story.title}</strong>
                <small>{story.genreName || "Original story"}</small>
              </Link>
            ))}
          </div>
        ) : null}
      </section>
    </main>
  );
}
