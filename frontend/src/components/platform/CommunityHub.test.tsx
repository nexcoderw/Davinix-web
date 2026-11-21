import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { TextStory } from "@/lib/writing/types";
import { CommunityHub } from "./CommunityHub";

const mocks = vi.hoisted(() => ({ platformRequest: vi.fn() }));

vi.mock("@/lib/platform/client", async () => {
  const actual = await vi.importActual<typeof import("@/lib/platform/client")>(
    "@/lib/platform/client",
  );
  return { ...actual, platformRequest: mocks.platformRequest };
});

const story: TextStory = {
  id: "123e4567-e89b-42d3-a456-426614174000",
  title: "The Last Gate",
  synopsis: "A published story.",
  coverUrl: "",
  genreId: null,
  genreName: "Fantasy",
  ownerName: "DANIVIX",
  ownerProfileId: null,
  ownerUserId: null,
  status: "published",
  publishedAt: "2026-10-12T00:00:00Z",
  createdAt: "2026-10-11T00:00:00Z",
  updatedAt: "2026-10-12T00:00:00Z",
  chapters: [],
};

describe("CommunityHub", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.platformRequest.mockImplementation((path: string) => {
      if (path.endsWith("/follow")) return Promise.resolve(undefined);
      return Promise.resolve({
        results: [
          {
            id: "123e4567-e89b-42d3-a456-426614174001",
            display_name: "Amara",
            username: "amara",
            avatar_url: "",
            follower_count: 20,
            is_following: false,
          },
        ],
      });
    });
  });

  it("renders published stories and API-backed member recommendations", async () => {
    render(<CommunityHub stories={[story]} />);
    expect(
      screen.getByRole("heading", { name: "Stories bring us together." }),
    ).toBeVisible();
    expect(
      screen.getByRole("link", { name: `View ${story.title}` }),
    ).toHaveAttribute("href", `/stories/read/${story.id}`);
    expect(await screen.findByText("Amara")).toBeVisible();

    fireEvent.click(screen.getByRole("button", { name: "Follow" }));
    await waitFor(() =>
      expect(mocks.platformRequest).toHaveBeenCalledWith(
        "creators/123e4567-e89b-42d3-a456-426614174001/follow",
        expect.objectContaining({ method: "POST" }),
      ),
    );
    expect(screen.getByRole("button", { name: "Following" })).toBeVisible();
  });
});
