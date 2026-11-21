import { afterEach, describe, expect, it, vi } from "vitest";
import { getPublicTextStories } from "./api";

describe("public story API", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("loads the authoritative recent story list without caching", async () => {
    vi.stubEnv("DJANGO_API_BASE_URL", "https://api.example.test/api/v1");
    const fetcher = vi.fn(
      async () =>
        new Response(
          JSON.stringify([
            {
              id: "story-1",
              title: "Newest Story",
              synopsis: "Freshly published.",
              cover_url: "https://media.example.test/story.jpg",
              status: "published",
              chapters: [],
            },
          ]),
          { status: 200, headers: { "content-type": "application/json" } },
        ),
    );

    const stories = await getPublicTextStories(fetcher as typeof fetch);

    expect(stories[0]?.title).toBe("Newest Story");
    expect(fetcher).toHaveBeenCalledWith(
      "https://api.example.test/api/v1/stories/",
      expect.objectContaining({ cache: "no-store" }),
    );
  });
});
