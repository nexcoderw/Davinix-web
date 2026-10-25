import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ContinueWatchingRow } from "./ContinueWatchingRow";

const movie = {
  id: "123e4567-e89b-42d3-a456-426614174000",
  title: "A Published Film",
  slug: "a-published-film",
  synopsis: "A real response fixture.",
  content_type: "movie",
  source_type: "original",
  creator_name: "Creator",
  release_date: "2026-01-10",
  duration_seconds: 7200,
  age_rating: "PG-13",
  poster_url: "https://media.example.test/poster.jpg",
  backdrop_url: "https://media.example.test/backdrop.jpg",
  is_interactive: false,
  is_playable: true,
  genres: [{ id: "g1", name: "Drama", slug: "drama" }],
};

describe("ContinueWatchingRow", () => {
  afterEach(() => vi.restoreAllMocks());

  it("renders authenticated playback progress from the platform route", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          results: [
            {
              id: "progress-1",
              movie_detail: movie,
              position_seconds: 1800,
              duration_seconds: 7200,
            },
          ],
        }),
        { status: 200 },
      ),
    );

    render(<ContinueWatchingRow />);

    expect(await screen.findByText(movie.title)).toBeVisible();
    expect(screen.getByText("1h 30m left")).toBeVisible();
    expect(screen.getByLabelText("25 percent watched")).toBeVisible();
    expect(
      screen.getByRole("link", { name: `Resume ${movie.title}` }),
    ).toHaveAttribute("href", `/movies/${movie.id}/watch`);
  });

  it("stays hidden for signed-out visitors", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ detail: "Sign in to continue." }), {
        status: 401,
      }),
    );

    render(<ContinueWatchingRow />);

    expect(
      screen.getByLabelText("Loading continue watching"),
    ).toBeInTheDocument();
    await vi.waitFor(() =>
      expect(
        screen.queryByRole("heading", { name: "Continue Watching" }),
      ).not.toBeInTheDocument(),
    );
  });
});
