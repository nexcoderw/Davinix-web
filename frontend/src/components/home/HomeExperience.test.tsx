import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { HomeExperience } from "./HomeExperience";
import { HomeErrorState } from "@/components/states/HomeErrorState";
import HomeLoading from "@/app/(site)/loading";
import type { CatalogTitle } from "@/lib/catalog/types";

vi.mock("./ContinueWatchingRow", () => ({
  ContinueWatchingRow: () => null,
}));

vi.mock("@/components/platform/WatchlistButton", () => ({
  WatchlistButton: () => null,
}));

const title: CatalogTitle = {
  id: "1",
  title: "A Published Film",
  slug: "a-published-film",
  synopsis: "A story returned by Django.",
  contentType: "movie",
  sourceType: "original",
  creatorName: "Creator",
  creatorProfileId: null,
  releaseDate: "2026-01-10",
  durationSeconds: 7200,
  ageRating: "PG-13",
  posterUrl: "https://media.example.test/poster.jpg",
  backdropUrl: "https://media.example.test/backdrop.jpg",
  trailerUrl: "",
  isFeatured: true,
  isInteractive: false,
  accessType: "free",
  isPlayable: true,
  genres: [{ id: "g1", name: "Drama", slug: "drama" }],
};

describe("Home experience states", () => {
  it("renders API-backed featured and catalog sections", () => {
    render(
      <HomeExperience
        catalog={{ featured: title, trending: [title], recent: [title] }}
      />,
    );
    expect(
      screen.getByRole("heading", { name: title.title, level: 1 }),
    ).toBeVisible();
    expect(screen.getByRole("heading", { name: "Trending Now" })).toBeVisible();
    expect(
      screen.getByRole("heading", {
        name: "Your imagination. Your next movie.",
      }),
    ).toBeVisible();
    expect(document.querySelector(".hero__art img")).toHaveAttribute(
      "src",
      "/Braided warrior over a golden kingdom-1.png",
    );
  });

  it("renders an honest empty state", () => {
    render(
      <HomeExperience catalog={{ featured: null, trending: [], recent: [] }} />,
    );
    expect(
      screen.getByRole("heading", {
        name: "The screen is ready for its first story.",
      }),
    ).toBeVisible();
    expect(screen.queryByText(title.title)).not.toBeInTheDocument();
  });

  it("renders offline and server-error messages", () => {
    const { rerender } = render(<HomeErrorState offline />);
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Reconnect to enter the story.",
    );
    rerender(<HomeErrorState offline={false} />);
    expect(screen.getByRole("alert")).toHaveTextContent(
      "The catalog missed its cue.",
    );
  });

  it("renders a stable loading skeleton", () => {
    render(<HomeLoading />);
    expect(screen.getByLabelText("Loading catalog")).toHaveAttribute(
      "aria-busy",
      "true",
    );
    expect(screen.getByText("Loading movies")).toBeInTheDocument();
  });
});
