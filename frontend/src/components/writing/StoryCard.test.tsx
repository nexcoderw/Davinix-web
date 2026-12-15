import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StoryCard } from "./StoryCard";

const story = {
  id: "story-1",
  title: "The Violet Road",
  synopsis: "A traveler follows a road that only appears at dusk.",
  coverUrl: "",
  genreId: "genre-1",
  genreName: "Fantasy",
  ownerName: "Amina",
  ownerProfileId: "profile-1",
  ownerUserId: "user-1",
  status: "published" as const,
  publishedAt: "2026-01-04T00:00:00Z",
  createdAt: "2026-01-01T00:00:00Z",
  updatedAt: "2026-01-04T00:00:00Z",
  chapters: [
    {
      id: "chapter-1",
      title: "Dusk",
      content: "The road appeared.",
      position: 1,
      createdAt: "2026-01-01T00:00:00Z",
      updatedAt: "2026-01-01T00:00:00Z",
    },
  ],
};

describe("StoryCard", () => {
  it("renders real story metadata and the text-story reading route", () => {
    render(<StoryCard story={story} />);
    expect(
      screen.getByRole("link", { name: /The Violet Road/i }),
    ).toHaveAttribute("href", "/stories/read/story-1");
    expect(screen.getByText("Fantasy · Amina")).toBeVisible();
    expect(screen.getByText("1 ch.")).toBeVisible();
    expect(screen.getByText(/traveler follows/i)).toBeVisible();
  });
});
