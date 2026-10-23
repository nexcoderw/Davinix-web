import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { CatalogTitle } from "@/lib/catalog/types";
import { CommunityHub } from "./CommunityHub";

const mocks = vi.hoisted(() => ({ platformRequest: vi.fn() }));

vi.mock("@/lib/platform/client", async () => {
  const actual = await vi.importActual<typeof import("@/lib/platform/client")>(
    "@/lib/platform/client",
  );
  return { ...actual, platformRequest: mocks.platformRequest };
});

const title: CatalogTitle = {
  id: "123e4567-e89b-42d3-a456-426614174000",
  title: "The Last Gate",
  slug: "the-last-gate",
  synopsis: "A published cinematic story.",
  contentType: "movie",
  sourceType: "original",
  creatorName: "DANIVIX",
  creatorProfileId: null,
  releaseDate: "2026-10-12",
  durationSeconds: 6000,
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

describe("CommunityHub", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.platformRequest.mockResolvedValue({
      results: [
        {
          id: "creator-1",
          display_name: "Amara",
          username: "amara",
          avatar_url: "",
        },
      ],
    });
  });

  it("renders published films and API-backed creator recommendations", async () => {
    render(<CommunityHub titles={[title]} />);
    expect(
      screen.getByRole("heading", { name: "Stories bring us together." }),
    ).toBeVisible();
    expect(
      screen.getByRole("link", { name: `View ${title.title}` }),
    ).toBeVisible();
    expect(await screen.findByText("Amara")).toBeVisible();
    expect(
      screen.getByRole("navigation", { name: "Community views" }),
    ).toBeVisible();
  });
});
