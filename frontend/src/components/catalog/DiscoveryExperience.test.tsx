import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { CatalogTitle, DiscoveryCatalog } from "@/lib/catalog/types";
import { DiscoveryExperience } from "./DiscoveryExperience";

vi.mock("next/navigation", () => ({
  usePathname: () => "/movies",
  useRouter: () => ({ push: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("@/components/home/ContinueWatchingRow", () => ({
  ContinueWatchingRow: () => <section>Continue Watching</section>,
}));

const title: CatalogTitle = {
  id: "123e4567-e89b-42d3-a456-426614174000",
  title: "The Last Gate",
  slug: "the-last-gate",
  synopsis: "A cinematic story returned by Django.",
  contentType: "movie",
  sourceType: "original",
  creatorName: "DANIVIX",
  creatorProfileId: null,
  releaseDate: "2026-10-12",
  durationSeconds: 6120,
  ageRating: "PG-13",
  posterUrl: "",
  backdropUrl: "",
  trailerUrl: "",
  isFeatured: true,
  isInteractive: false,
  accessType: "free",
  isPlayable: true,
  genres: [{ id: "g1", name: "Fantasy", slug: "fantasy" }],
};

const catalog: DiscoveryCatalog = {
  featured: title,
  trending: [title],
  recent: [title],
  genres: title.genres,
};

describe("DiscoveryExperience", () => {
  it("renders the movie showcase with filters and both content rows", () => {
    render(<DiscoveryExperience contentType="movie" catalog={catalog} />);
    expect(
      screen.getByRole("heading", { name: title.title, level: 1 }),
    ).toBeVisible();
    expect(
      screen.getByRole("heading", { name: "Discover Movies" }),
    ).toBeVisible();
    expect(
      screen.getByRole("heading", { name: "Trending Movies" }),
    ).toBeVisible();
    expect(screen.getByRole("heading", { name: "New Releases" })).toBeVisible();
    expect(screen.getByRole("combobox", { name: "Genre" })).toBeVisible();
  });

  it("renders series-specific navigation and sections", () => {
    const series = { ...title, contentType: "series" as const };
    render(
      <DiscoveryExperience
        contentType="series"
        catalog={{
          ...catalog,
          featured: series,
          trending: [series],
          recent: [series],
        }}
      />,
    );
    expect(
      screen.getByRole("heading", { name: "Find Your Next Series" }),
    ).toBeVisible();
    expect(
      screen.getByRole("navigation", { name: "Series genres" }),
    ).toBeVisible();
    expect(
      screen.getByRole("heading", { name: "Popular Series" }),
    ).toBeVisible();
    expect(screen.getByText("Continue Watching")).toBeVisible();
  });
});
