import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getHomeCatalog } from "./api";

const movie = {
  id: "1",
  title: "A Published Film",
  slug: "a-published-film",
  synopsis: "A real response fixture.",
  content_type: "movie",
  source_type: "original",
  creator_name: "Creator",
  release_date: "2026-01-10",
  duration_seconds: 7200,
  age_rating: "PG-13",
  poster_url: "https://media.example.test/poster.jpg",
  backdrop_url: "https://media.example.test/backdrop.jpg",
  is_interactive: false,
  is_playable: true,
  genres: [{ id: "g1", name: "Drama", slug: "drama" }],
};

describe("catalog API", () => {
  beforeEach(() => {
    process.env.DJANGO_API_BASE_URL = "http://django.test/api/v1";
  });
  afterEach(() => {
    delete process.env.DJANGO_API_BASE_URL;
    vi.restoreAllMocks();
  });

  it("loads typed featured, trending, and recent titles", async () => {
    const fetcher = vi.fn().mockImplementation(() =>
      Promise.resolve(
        new Response(JSON.stringify({ count: 1, results: [movie] }), {
          status: 200,
        }),
      ),
    );
    const catalog = await getHomeCatalog(fetcher);
    expect(catalog.featured).toEqual(
      expect.objectContaining({ title: movie.title, contentType: "movie" }),
    );
    expect(catalog.trending).toHaveLength(1);
    expect(catalog.recent).toHaveLength(1);
    expect(fetcher).toHaveBeenCalledTimes(3);
  });

  it("preserves a genuine empty catalog", async () => {
    const fetcher = vi.fn().mockImplementation(() =>
      Promise.resolve(
        new Response(JSON.stringify({ count: 0, results: [] }), {
          status: 200,
        }),
      ),
    );
    await expect(getHomeCatalog(fetcher)).resolves.toEqual({
      featured: null,
      trending: [],
      recent: [],
    });
  });

  it("reports network failures as offline without inventing content", async () => {
    const fetcher = vi.fn().mockRejectedValue(new TypeError("network failed"));
    await expect(getHomeCatalog(fetcher)).rejects.toMatchObject({
      kind: "offline",
    });
  });

  it("reports malformed and unsuccessful responses as service failures", async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValue(
        new Response(JSON.stringify({ detail: "internal" }), { status: 503 }),
      );
    await expect(getHomeCatalog(fetcher)).rejects.toMatchObject({
      kind: "service",
    });
  });
});
