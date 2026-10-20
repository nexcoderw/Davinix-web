import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MovieCard } from "./MovieCard";
import type { CatalogTitle } from "@/lib/catalog/types";

const title: CatalogTitle = {
  id: "123e4567-e89b-42d3-a456-426614174000",
  title: "A Published Film",
  slug: "a-published-film",
  synopsis: "A real title.",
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
  isInteractive: true,
  accessType: "free",
  isPlayable: true,
  genres: [{ id: "g1", name: "Drama", slug: "drama" }],
};

describe("MovieCard", () => {
  it("links API-backed titles to stable detail routes", () => {
    render(<MovieCard title={title} />);
    expect(
      screen.getByRole("link", { name: /A Published Film/u }),
    ).toHaveAttribute("href", `/movies/${title.id}`);
    expect(screen.getByText("Interactive")).toBeVisible();
  });
});
