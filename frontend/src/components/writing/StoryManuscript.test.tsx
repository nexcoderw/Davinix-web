import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StoryManuscript } from "./StoryManuscript";
import type { TextStory } from "@/lib/writing/types";

const story: TextStory = {
  id: "story-id",
  title: "The Paper Kingdom",
  synopsis: "A cartographer follows a living map.",
  coverUrl: "",
  genreId: null,
  genreName: "Fantasy",
  ownerName: "Amina",
  ownerProfileId: null,
  ownerUserId: null,
  status: "draft",
  publishedAt: null,
  createdAt: "",
  updatedAt: "",
  chapters: [
    {
      id: "chapter-id",
      title: "The Map",
      content: "The ink moved.\n\nA new road appeared.",
      position: 0,
      createdAt: "",
      updatedAt: "",
    },
  ],
};

describe("StoryManuscript", () => {
  it("renders the private preview in public reading order", () => {
    render(<StoryManuscript story={story} preview />);
    expect(screen.getByText("PRIVATE PREVIEW")).toBeVisible();
    expect(
      screen.getByRole("heading", { name: story.title, level: 1 }),
    ).toBeVisible();
    expect(
      screen.getByRole("heading", { name: "The Map", level: 2 }),
    ).toBeVisible();
    expect(screen.getByText("A new road appeared.")).toBeVisible();
  });
});
