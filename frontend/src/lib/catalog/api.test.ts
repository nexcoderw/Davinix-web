import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  CatalogError,
  getDiscoveryCatalog,
  getHomeCatalog,
  getMovieDetail,
  getSeriesSeasons,
  getStoryDetail,
  searchCatalog,
} from "./api";

const stableId = "123e4567-e89b-42d3-a456-426614174000";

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

  it("loads a content-type discovery catalog with supported filters", async () => {
    const fetcher = vi
      .fn()
      .mockImplementation(() =>
        Promise.resolve(
          new Response(JSON.stringify({ results: [movie] }), { status: 200 }),
        ),
      );
    const catalog = await getDiscoveryCatalog(
      "movie",
      { genre: "drama", ordering: "-view_count" },
      fetcher,
    );
    expect(catalog.featured?.title).toBe(movie.title);
    expect(catalog.trending).toHaveLength(1);
    expect(fetcher).toHaveBeenCalledTimes(4);
    expect(fetcher).toHaveBeenCalledWith(
      expect.stringContaining("content_type=movie"),
      expect.any(Object),
    );
    expect(fetcher).toHaveBeenCalledWith(
      expect.stringContaining("genre=drama"),
      expect.any(Object),
    );
    expect(fetcher).toHaveBeenCalledWith(
      expect.stringContaining("ordering=-view_count"),
      expect.any(Object),
    );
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

  it("encodes search terms and returns only typed catalog records", async () => {
    const fetcher = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ results: [movie, { title: "invalid" }] }), {
        status: 200,
      }),
    );
    await expect(searchCatalog("lost kingdom", fetcher)).resolves.toHaveLength(
      1,
    );
    expect(fetcher).toHaveBeenCalledWith(
      expect.stringContaining("q=lost+kingdom"),
      expect.any(Object),
    );
  });

  it("rejects unsafe identifiers before requesting movie details", async () => {
    const fetcher = vi.fn();
    await expect(getMovieDetail("../private", fetcher)).rejects.toEqual(
      expect.objectContaining<Partial<CatalogError>>({ kind: "notFound" }),
    );
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("loads public interactive story metadata and available characters", async () => {
    const fetcher = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          id: stableId,
          movie_id: stableId,
          title: "The Last Gate",
          description: "Choose a path.",
          version: 2,
          estimated_duration_minutes: 24,
          characters: [
            {
              id: stableId,
              name: "Traveler",
              description: "A determined explorer.",
              image_url: "https://media.example.test/traveler.jpg",
              role: "Hero",
            },
          ],
        }),
        { status: 200 },
      ),
    );
    await expect(getStoryDetail(stableId, fetcher)).resolves.toEqual(
      expect.objectContaining({ title: "The Last Gate", version: 2 }),
    );
  });

  it("loads published seasons and their published episodes", async () => {
    const fetcher = vi.fn().mockImplementation((url: string) => {
      const body = url.includes("/episodes/")
        ? {
            results: [
              {
                id: stableId,
                number: 1,
                title: "The Gate",
                description: "A beginning.",
                duration_seconds: 2400,
                thumbnail_url: "https://media.example.test/episode.jpg",
              },
            ],
          }
        : {
            results: [
              {
                id: stableId,
                number: 1,
                title: "Awakening",
                description: "The first season.",
              },
            ],
          };
      return Promise.resolve(
        new Response(JSON.stringify(body), { status: 200 }),
      );
    });
    await expect(getSeriesSeasons(stableId, fetcher)).resolves.toEqual([
      expect.objectContaining({
        title: "Awakening",
        episodes: [expect.objectContaining({ title: "The Gate" })],
      }),
    ]);
    expect(fetcher).toHaveBeenCalledTimes(2);
  });
});
