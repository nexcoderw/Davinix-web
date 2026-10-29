"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { MediaArtwork } from "@/components/catalog/MediaArtwork";
import { cinematicArtwork } from "@/components/catalog/cinematicArtwork";
import { Icon } from "@/components/icons/Icon";
import {
  platformRequest,
  PlatformError,
  resultList,
} from "@/lib/platform/client";
import type { CreatorProfile, PublicAuthor } from "@/lib/platform/types";

const PAGE_SIZE = 6;

export function FollowConnections({
  profileId,
  kind,
}: {
  profileId: string;
  kind: "followers" | "following";
}) {
  const [profile, setProfile] = useState<CreatorProfile | null>(null);
  const [items, setItems] = useState<Array<CreatorProfile | PublicAuthor>>([]);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const [pendingProfileId, setPendingProfileId] = useState("");

  const load = useCallback(async () => {
    setError("");
    try {
      const [profileValue, value] = await Promise.all([
        platformRequest<CreatorProfile>(`creators/${profileId}`),
        platformRequest<unknown>(`creators/${profileId}/${kind}?page_size=50`),
      ]);
      setProfile(profileValue);
      setItems(resultList(value));
    } catch (reason) {
      setError(
        reason instanceof PlatformError
          ? reason.message
          : "Connections could not be loaded.",
      );
    }
  }, [kind, profileId]);

  useEffect(() => void load(), [load]);

  async function toggleFollow(
    item: CreatorProfile | PublicAuthor,
    creatorProfileId: string,
  ) {
    const following = Boolean(item.is_following);
    setPendingProfileId(creatorProfileId);
    setError("");
    try {
      await platformRequest<void>(`creators/${creatorProfileId}/follow`, {
        method: following ? "DELETE" : "POST",
        ...(following
          ? {}
          : { body: "{}", headers: { "content-type": "application/json" } }),
      });
      await load();
    } catch (reason) {
      setError(
        reason instanceof PlatformError
          ? reason.message
          : "Follow status could not be changed.",
      );
    } finally {
      setPendingProfileId("");
    }
  }

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return items;
    return items.filter(
      (item) =>
        item.display_name.toLowerCase().includes(term) ||
        item.username.toLowerCase().includes(term),
    );
  }, [items, query]);
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  if (!profile && !error) {
    return (
      <main className="profile-page">
        <div className="platform-state">Loading connections…</div>
      </main>
    );
  }

  return (
    <main className="profile-page">
      <section className="connections-page">
        {profile ? (
          <header className="connections-profile">
            <MediaArtwork
              src={profile.avatar_url || cinematicArtwork(0)}
              alt={profile.display_name}
            />
            <div>
              <h1>{profile.display_name || profile.username}</h1>
              <span>@{profile.username}</span>
              <p>{profile.biography || "DANIVIX creator"}</p>
            </div>
            <Link href={`/creators/${profile.id}`}>← Back to Profile</Link>
          </header>
        ) : null}
        <div className="connections-toolbar">
          <nav aria-label="Connections">
            <Link
              className={kind === "followers" ? "is-active" : ""}
              href={`/creators/${profileId}/followers`}
            >
              Followers ({profile?.follower_count ?? 0})
            </Link>
            <Link
              className={kind === "following" ? "is-active" : ""}
              href={`/creators/${profileId}/following`}
            >
              Following ({profile?.following_count ?? 0})
            </Link>
          </nav>
          <label>
            <Icon name="search" />
            <span className="sr-only">Search people</span>
            <input
              type="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
              placeholder="Search people…"
            />
          </label>
        </div>
        {error ? (
          <div className="platform-state platform-state--error" role="alert">
            {error}
          </div>
        ) : null}
        {!error && !visible.length ? (
          <div className="platform-empty">No connections to show.</div>
        ) : null}
        <div className="connections-list">
          {visible.map((item, index) => {
            const creator = "slug" in item;
            const creatorProfileId = creator
              ? item.id
              : item.creator_profile_id;
            const href = creatorProfileId
              ? `/creators/${creatorProfileId}`
              : "/creators";
            return (
              <article key={item.id}>
                <Link className="connections-list__person" href={href}>
                  <MediaArtwork
                    src={item.avatar_url || cinematicArtwork(index)}
                    alt={item.display_name || item.username}
                  />
                  <span>
                    <strong>{item.display_name || item.username}</strong>
                    <small>@{item.username}</small>
                  </span>
                </Link>
                <p>
                  {creator
                    ? item.biography || item.public_region
                    : "DANIVIX member"}
                </p>
                {creatorProfileId ? (
                  <button
                    className={
                      item.is_following
                        ? "button button--secondary button--compact"
                        : "button button--primary button--compact"
                    }
                    type="button"
                    disabled={pendingProfileId === creatorProfileId}
                    onClick={() => void toggleFollow(item, creatorProfileId)}
                  >
                    {pendingProfileId === creatorProfileId
                      ? "Saving…"
                      : item.is_following
                        ? "Following"
                        : "Follow"}
                  </button>
                ) : (
                  <span className="connections-list__member">Member</span>
                )}
                <span aria-hidden="true">⋮</span>
              </article>
            );
          })}
        </div>
        {pages > 1 ? (
          <nav className="connections-pagination" aria-label="Connection pages">
            <button
              disabled={page === 1}
              onClick={() => setPage((value) => value - 1)}
            >
              ‹
            </button>
            {Array.from({ length: pages }, (_, index) => index + 1).map(
              (value) => (
                <button
                  className={value === page ? "is-active" : ""}
                  key={value}
                  onClick={() => setPage(value)}
                  aria-current={value === page ? "page" : undefined}
                >
                  {value}
                </button>
              ),
            )}
            <button
              disabled={page === pages}
              onClick={() => setPage((value) => value + 1)}
            >
              ›
            </button>
          </nav>
        ) : null}
      </section>
    </main>
  );
}
