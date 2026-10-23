import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { LibraryHub } from "./LibraryHub";

const { platformRequest } = vi.hoisted(() => ({
  platformRequest: vi.fn(),
}));

vi.mock("@/lib/platform/client", async () => {
  const actual = await vi.importActual<typeof import("@/lib/platform/client")>(
    "@/lib/platform/client",
  );
  return { ...actual, platformRequest };
});

const movie = {
  id: "123e4567-e89b-42d3-a456-426614174000",
  title: "Echoes of the Ancestors",
  slug: "echoes-of-the-ancestors",
  synopsis: "A hidden legacy connects two kingdoms.",
  content_type: "movie",
  source_type: "original",
  creator_name: "DANIVIX",
  creator_profile_id: null,
  release_date: "2024-06-01",
  duration_seconds: 8040,
  age_rating: "PG-13",
  poster_url: "",
  backdrop_url: "",
  trailer_url: "",
  is_featured: true,
  is_interactive: false,
  access_type: "free",
  is_playable: true,
  genres: [{ id: "g1", name: "Fantasy", slug: "fantasy" }],
};

describe("LibraryHub", () => {
  beforeEach(() => {
    platformRequest.mockImplementation((path: string) => {
      if (path.startsWith("me/watchlist")) {
        return Promise.resolve({
          results: [{ id: "saved-1", movie, added_at: "2026-10-23" }],
        });
      }
      return Promise.resolve({
        results: [
          {
            id: "progress-1",
            movie_detail: movie,
            position_seconds: 4020,
            duration_seconds: 8040,
            last_watched_at: "2026-10-23",
          },
        ],
      });
    });
  });

  it("renders the saved-title view from the authenticated watchlist", async () => {
    render(<LibraryHub view="watchlist" />);
    expect(
      await screen.findByRole("heading", { name: "My List" }),
    ).toBeVisible();
    expect(screen.getByText(movie.title)).toBeVisible();
    expect(screen.getByRole("link", { name: /Watch History/ })).toHaveAttribute(
      "href",
      "/watch-history",
    );
  });

  it("renders viewing progress with a connected resume action", async () => {
    render(<LibraryHub view="history" />);
    expect(
      await screen.findByRole("heading", { name: "Watch History" }),
    ).toBeVisible();
    expect(screen.getByText("50%")).toBeVisible();
    expect(screen.getByRole("link", { name: "Resume" })).toHaveAttribute(
      "href",
      `/movies/${movie.id}/watch`,
    );
    await waitFor(() => expect(platformRequest).toHaveBeenCalledTimes(2));
  });
});
