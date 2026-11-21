import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { StoryEngagement } from "./StoryEngagement";

const mocks = vi.hoisted(() => ({
  platformRequest: vi.fn(),
  currentUser: vi.fn(),
  copy: vi.fn(),
}));

vi.mock("@/lib/platform/client", async () => {
  const actual = await vi.importActual<typeof import("@/lib/platform/client")>(
    "@/lib/platform/client",
  );
  return { ...actual, platformRequest: mocks.platformRequest };
});

vi.mock("@/lib/auth/client", async () => {
  const actual =
    await vi.importActual<typeof import("@/lib/auth/client")>(
      "@/lib/auth/client",
    );
  return { ...actual, browserCurrentUser: mocks.currentUser };
});

const profile = {
  id: "123e4567-e89b-42d3-a456-426614174000",
  user_id: "123e4567-e89b-42d3-a456-426614174001",
  username: "writer",
  display_name: "Writer",
  biography: "",
  avatar_url: "",
  cover_url: "",
  public_region: "",
  is_verified: false,
  follower_count: 0,
  following_count: 0,
  published_movie_count: 0,
  published_story_count: 1,
  is_following: false,
};

describe("StoryEngagement", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: mocks.copy },
    });
    mocks.copy.mockResolvedValue(undefined);
    mocks.currentUser.mockResolvedValue({ id: "reader-id" });
    mocks.platformRequest.mockImplementation(
      (path: string, init?: RequestInit) => {
        if (path.endsWith("/likes") && init?.method === "POST") {
          return Promise.resolve({ count: 1, liked: true });
        }
        if (path.endsWith("/likes")) {
          return Promise.resolve({ count: 0, liked: false });
        }
        if (path.includes("/comments") && init?.method === "POST") {
          return Promise.resolve({
            id: "comment-id",
            author: {
              id: "reader-id",
              username: "reader",
              display_name: "Reader",
              avatar_url: "",
            },
            content: "Wonderful chapter",
            created_at: "2026-11-21T00:00:00Z",
          });
        }
        if (path.includes("/comments")) {
          return Promise.resolve({ results: [] });
        }
        if (path.endsWith("/follow")) return Promise.resolve(undefined);
        if (path.startsWith("creators/")) return Promise.resolve(profile);
        return Promise.reject(new Error(`Unexpected request: ${path}`));
      },
    );
  });

  it("connects like follow comment message and share actions", async () => {
    render(
      <StoryEngagement
        storyId="story-id"
        storyTitle="The Story"
        ownerProfileId={profile.id}
        ownerUserId={profile.user_id}
      />,
    );

    fireEvent.click(await screen.findByRole("button", { name: "♡ 0 likes" }));
    expect(
      await screen.findByRole("button", { name: "♥ 1 like" }),
    ).toBeVisible();

    fireEvent.click(screen.getByRole("button", { name: "Follow" }));
    expect(
      await screen.findByRole("button", { name: "Following" }),
    ).toBeVisible();

    fireEvent.change(
      screen.getByLabelText("Share what this story made you think or feel"),
      { target: { value: "Wonderful chapter" } },
    );
    fireEvent.click(screen.getAllByRole("button", { name: "Comment" })[1]);
    expect(await screen.findByText("Wonderful chapter")).toBeVisible();

    expect(screen.getByRole("link", { name: "Message" })).toHaveAttribute(
      "href",
      `/messages?recipient=${profile.user_id}`,
    );
    fireEvent.click(screen.getByRole("button", { name: "Share" }));
    await waitFor(() =>
      expect(mocks.copy).toHaveBeenCalledWith(window.location.href),
    );
  });
});
