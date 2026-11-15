import { describe, expect, it } from "vitest";
import { parseTextStory } from "./parser";

describe("text story parser", () => {
  it("sorts typed chapters using backend positions", () => {
    const story = parseTextStory({
      id: "story-id",
      title: "The Paper Kingdom",
      synopsis: "A complete story.",
      cover_url: "",
      genre_id: null,
      genre_name: "Fantasy",
      owner_name: "Writer",
      status: "published",
      published_at: "2026-10-21T00:00:00Z",
      created_at: "2026-10-20T00:00:00Z",
      updated_at: "2026-10-21T00:00:00Z",
      chapters: [
        { id: "two", title: "Second", content: "B", position: 1 },
        { id: "one", title: "First", content: "A", position: 0 },
      ],
    });
    expect(story?.chapters.map((chapter) => chapter.title)).toEqual([
      "First",
      "Second",
    ]);
    expect(story?.status).toBe("published");
  });

  it("rejects malformed story payloads", () => {
    expect(parseTextStory({ id: "story-id", status: "draft" })).toBeNull();
    expect(parseTextStory(null)).toBeNull();
  });

  it("uses the authenticated cover proxy for private drafts", () => {
    const story = parseTextStory({
      id: "story-id",
      title: "Private draft",
      status: "draft",
      cover_url: "https://api.example.test/private-cover",
      chapters: [],
    });

    expect(story?.coverUrl).toBe("/api/writing/stories/story-id/cover-file");
  });
});
