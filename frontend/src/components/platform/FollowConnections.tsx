"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { MediaArtwork } from "@/components/catalog/MediaArtwork";
import {
  platformRequest,
  PlatformError,
  resultList,
} from "@/lib/platform/client";
import type { CreatorProfile, PublicAuthor } from "@/lib/platform/types";

export function FollowConnections({
  profileId,
  kind,
}: {
  profileId: string;
  kind: "followers" | "following";
}) {
  const [items, setItems] = useState<Array<CreatorProfile | PublicAuthor>>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    void platformRequest<unknown>(`creators/${profileId}/${kind}?page_size=50`)
      .then((value) => setItems(resultList(value)))
      .catch((reason: unknown) =>
        setError(
          reason instanceof PlatformError
            ? reason.message
            : "Connections could not be loaded.",
        ),
      );
  }, [kind, profileId]);

  return (
    <main className="platform-page platform-page--narrow">
      <header className="platform-hero platform-hero--compact">
        <Link className="text-link" href={`/creators/${profileId}`}>
          ← Creator profile
        </Link>
        <span className="eyebrow">COMMUNITY</span>
        <h1>{kind === "followers" ? "Followers" : "Following"}</h1>
      </header>
      {error ? (
        <div className="platform-state platform-state--error" role="alert">
          {error}
        </div>
      ) : null}
      {!error && !items.length ? (
        <div className="platform-empty">No connections to show.</div>
      ) : null}
      <div className="connection-list">
        {items.map((item) => {
          const profile = "slug" in item;
          const label = profile ? item.display_name : item.display_name;
          const username = item.username;
          const href = profile ? `/creators/${item.id}` : "/creators";
          return (
            <Link className="connection-row" href={href} key={item.id}>
              <MediaArtwork src={item.avatar_url} alt={label || username} />
              <div>
                <strong>{label || username}</strong>
                <span>@{username}</span>
              </div>
            </Link>
          );
        })}
      </div>
    </main>
  );
}
