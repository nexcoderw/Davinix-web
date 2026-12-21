import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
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
    {
      id: "chapter-id-2",
      title: "The Road",
      content: "Beyond the valley, the paper road became real.",
      position: 1,
      createdAt: "",
      updatedAt: "",
    },
  ],
};

describe("StoryManuscript", () => {
  const scrollTo = vi.fn();

  beforeEach(() => {
    scrollTo.mockClear();
    Object.defineProperty(HTMLElement.prototype, "scrollTo", {
      configurable: true,
      value: scrollTo,
    });
  });

  afterEach(() => {
    window.localStorage.clear();
  });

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
    expect(
      screen.getByText(
        "Swipe or scroll sideways to turn chapters. Arrow keys also work.",
      ),
    ).toBeVisible();
  });

  it("turns chapters with keyboard and visible chapter controls", () => {
    render(<StoryManuscript story={story} preview />);
    const chapterTrack = screen.getByLabelText("Story chapters");
    Object.defineProperty(chapterTrack, "clientWidth", { value: 800 });

    fireEvent.change(screen.getByRole("combobox", { name: "Open chapter" }), {
      target: { value: "1" },
    });

    expect(screen.getByText("Chapter 2 of 2")).toBeVisible();
    expect(scrollTo).toHaveBeenCalledWith(
      expect.objectContaining({ left: 800 }),
    );
    fireEvent.keyDown(chapterTrack, { key: "Home" });
    expect(screen.getByText("Chapter 1 of 2")).toBeVisible();
    expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Next" })).not.toBeDisabled();
  });

  it("applies and persists reader settings", () => {
    render(<StoryManuscript story={story} preview />);
    fireEvent.click(screen.getByRole("button", { name: "Reading settings" }));
    fireEvent.change(screen.getByLabelText("Text size"), {
      target: { value: "large" },
    });
    fireEvent.click(screen.getByRole("radio", { name: "Dark" }));
    expect(screen.getByRole("radio", { name: "Dark" })).toBeChecked();
    expect(window.localStorage.getItem("danivix-reader-preferences")).toContain(
      '"fontSize":"large"',
    );
  });
});
