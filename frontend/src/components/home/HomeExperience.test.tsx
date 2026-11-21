import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import HomeLoading from "@/app/(site)/loading";
import { HomeErrorState } from "@/components/states/HomeErrorState";
import type { TextStory } from "@/lib/writing/types";
import { HomeExperience } from "./HomeExperience";

const story: TextStory = {
  id: "story-1",
  title: "The Violet Road",
  synopsis: "A traveler follows a road that only appears at midnight.",
  coverUrl: "https://media.example.test/violet-road.jpg",
  genreId: "genre-1",
  genreName: "Fantasy",
  ownerName: "Aline Writer",
  ownerProfileId: "profile-1",
  ownerUserId: "user-1",
  status: "published",
  publishedAt: "2026-11-17T00:00:00Z",
  createdAt: "2026-11-16T00:00:00Z",
  updatedAt: "2026-11-17T00:00:00Z",
  chapters: [],
};

describe("Home experience states", () => {
  it("features the newest published story and lists it under recent stories", () => {
    render(<HomeExperience stories={[story]} />);

    expect(
      screen.getByRole("heading", { name: story.title, level: 1 }),
    ).toBeVisible();
    expect(
      screen.getByRole("heading", { name: "Recent Stories" }),
    ).toBeVisible();
    expect(
      screen.getAllByRole("link", { name: /The Violet Road/u })[0],
    ).toHaveAttribute("href", `/stories/read/${story.id}`);
    expect(document.querySelector(".hero__art img")).toHaveAttribute(
      "src",
      story.coverUrl,
    );
  });

  it("renders an honest empty state", () => {
    render(<HomeExperience stories={[]} />);
    expect(
      screen.getByRole("heading", { name: "The first page is waiting." }),
    ).toBeVisible();
    expect(screen.queryByText(story.title)).not.toBeInTheDocument();
  });

  it("renders offline and server-error messages", () => {
    const { rerender } = render(<HomeErrorState offline />);
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Reconnect to enter the story.",
    );
    rerender(<HomeErrorState offline={false} />);
    expect(screen.getByRole("alert")).toHaveTextContent(
      "The stories missed their cue.",
    );
  });

  it("renders a stable story loading skeleton", () => {
    render(<HomeLoading />);
    expect(screen.getByLabelText("Loading stories")).toHaveAttribute(
      "aria-busy",
      "true",
    );
    expect(screen.getByText("Loading stories")).toBeInTheDocument();
  });
});
