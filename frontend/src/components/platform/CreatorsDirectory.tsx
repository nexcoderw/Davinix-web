"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { MediaArtwork } from "@/components/catalog/MediaArtwork";
import {
  platformRequest,
  PlatformError,
  resultList,
} from "@/lib/platform/client";
import type { CreatorProfile } from "@/lib/platform/types";

export function CreatorsDirectory() {
  const [creators, setCreators] = useState<CreatorProfile[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async (search = "") => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ page_size: "50" });
      if (search.trim()) params.set("search", search.trim());
      setCreators(
        resultList<CreatorProfile>(
          await platformRequest<unknown>(`creators?${params}`),
        ),
      );
    } catch (reason) {
      setError(
        reason instanceof PlatformError
          ? reason.message
          : "Creators could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => void load(), [load]);

  return (
    <main className="platform-page">
      <header className="platform-hero">
        <span className="eyebrow">DANIVIX COMMUNITY</span>
        <h1>Meet the storytellers.</h1>
        <p>
          Member profiles, follower counts, and published work are supplied by
          the community API.
        </p>
        <form
          className="platform-search"
          onSubmit={(event) => {
            event.preventDefault();
            void load(query);
          }}
        >
          <label htmlFor="creator-search">Search members</label>
          <div>
            <input
              id="creator-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Name or member handle"
            />
            <button className="button button--primary" type="submit">
              Search
            </button>
          </div>
        </form>
      </header>
      {loading ? <div className="platform-state">Loading creators…</div> : null}
      {error ? (
        <div className="platform-state platform-state--error" role="alert">
          {error}
        </div>
      ) : null}
      {!loading && !error && !creators.length ? (
        <div className="platform-empty">No members match this search.</div>
      ) : null}
      <div className="creator-grid">
        {creators.map((creator) => (
          <Link
            className="creator-card"
            href={`/creators/${creator.id}`}
            key={creator.id}
          >
            <MediaArtwork
              className="creator-card__avatar"
              src={creator.avatar_url}
              alt={creator.display_name || creator.username}
            />
            <div>
              <h2>{creator.display_name || creator.username}</h2>
              <p>
                @{creator.username}
                {creator.is_verified ? " · Verified" : ""}
              </p>
              <span>
                {creator.follower_count} followers ·{" "}
                {creator.published_story_count} stories
              </span>
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}
