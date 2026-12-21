import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NotificationsCenter } from "./NotificationsCenter";

const mocks = vi.hoisted(() => ({
  platformRequest: vi.fn(),
  getPublicTextStory: vi.fn(),
}));

vi.mock("@/lib/platform/client", async () => {
  const actual = await vi.importActual<typeof import("@/lib/platform/client")>(
    "@/lib/platform/client",
  );
  return { ...actual, platformRequest: mocks.platformRequest };
});

vi.mock("@/lib/writing/api", () => ({
  getPublicTextStory: mocks.getPublicTextStory,
}));

vi.mock("@/lib/auth/client", () => ({
  browserCurrentUser: vi.fn().mockResolvedValue(null),
}));

describe("NotificationsCenter", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.platformRequest.mockImplementation((path: string) => {
      if (path === "me/notification-preferences") {
        return Promise.resolve({
          new_follower_enabled: true,
          comment_reply_enabled: true,
          creator_release_enabled: true,
          publication_updates_enabled: true,
          updated_at: "2026-12-01T00:00:00Z",
        });
      }
      if (path === "me/notifications?page_size=50") {
        return Promise.resolve({
          results: [
            {
              id: "notification-id",
              notification_type: "comment_reply",
              actor: {
                id: "actor-id",
                username: "writer",
                display_name: "Writer",
                avatar_url: "",
              },
              title: "New comment",
              message: "Writer replied to your comment.",
              destination_path: "/stories/read/story-id",
              is_read: false,
              created_at: "2026-12-20T12:00:00Z",
            },
          ],
        });
      }
      if (path.endsWith("/read")) {
        return Promise.resolve({
          id: "notification-id",
          is_read: true,
        });
      }
      if (path.endsWith("/likes")) {
        return Promise.resolve({ count: 0, liked: false });
      }
      if (path.includes("/comments")) return Promise.resolve({ results: [] });
      if (path.startsWith("creators/")) return Promise.resolve(null);
      return Promise.resolve({});
    });
    mocks.getPublicTextStory.mockResolvedValue({
      id: "story-id",
      title: "The Story",
      synopsis: "A story about tomorrow.",
      coverUrl: "/story-cover.jpg",
      genreId: null,
      genreName: "Mystery",
      ownerName: "Writer",
      ownerProfileId: null,
      ownerUserId: null,
      status: "published",
      publishedAt: "2026-12-01T00:00:00Z",
      createdAt: "2026-11-30T00:00:00Z",
      updatedAt: "2026-12-01T00:00:00Z",
      chapters: [],
    });
  });

  it("opens a story notification in a media and engagement dialog", async () => {
    render(<NotificationsCenter />);

    fireEvent.click(await screen.findByRole("button", { name: "Open" }));

    expect(await screen.findByRole("dialog", { name: "Writer" })).toBeVisible();
    expect(await screen.findByText("The Story")).toBeVisible();
    expect(screen.getByRole("button", { name: /0 likes/ })).toBeVisible();
    expect(screen.getByRole("button", { name: "Comment" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Share" })).toBeVisible();
    expect(screen.getByLabelText("Add a comment")).toBeVisible();
    await waitFor(() =>
      expect(mocks.platformRequest).toHaveBeenCalledWith(
        "me/notifications/notification-id/read",
        expect.objectContaining({ method: "POST" }),
      ),
    );
  });
});
