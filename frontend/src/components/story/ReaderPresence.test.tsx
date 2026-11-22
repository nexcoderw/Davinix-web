import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ReaderPresence } from "./ReaderPresence";

const mocks = vi.hoisted(() => ({ platformRequest: vi.fn(), push: vi.fn() }));

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: mocks.push }) }));

vi.mock("@/lib/platform/client", async () => {
  const actual = await vi.importActual<typeof import("@/lib/platform/client")>(
    "@/lib/platform/client",
  );
  return { ...actual, platformRequest: mocks.platformRequest };
});

const snapshot = {
  story_id: "story-id",
  chapter_id: "chapter-id",
  active_count: 2,
  expires_in_seconds: 75,
  readers: [
    {
      id: "reader-id",
      username: "mika",
      display_name: "Mika",
      avatar_url: "",
      creator_profile_id: "profile-id",
      is_following: false,
      follows_you: true,
      can_message: false,
    },
  ],
};

describe("ReaderPresence", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.platformRequest.mockImplementation((path: string) =>
      Promise.resolve(path.includes("presence") ? snapshot : {}),
    );
  });

  it("shows same-chapter readers and unlocks messaging after follow back", async () => {
    render(<ReaderPresence storyId="story-id" chapterId="chapter-id" />);

    fireEvent.click(
      await screen.findByRole("button", { name: "2 reading here" }),
    );
    expect(screen.getByRole("link", { name: "Mika" })).toHaveAttribute(
      "href",
      "/creators/profile-id",
    );
    fireEvent.click(screen.getByRole("button", { name: "Follow back" }));

    await waitFor(() =>
      expect(screen.getByRole("link", { name: "Message" })).toHaveAttribute(
        "href",
        "/messages?recipient=reader-id",
      ),
    );
    expect(mocks.platformRequest).toHaveBeenCalledWith(
      "creators/profile-id/follow",
      expect.objectContaining({ method: "POST" }),
    );
  });

  it("starts a video call with a mutually followed reader", async () => {
    mocks.platformRequest.mockImplementation((path: string) =>
      Promise.resolve(
        path.includes("presence")
          ? {
              ...snapshot,
              readers: [
                {
                  ...snapshot.readers[0],
                  is_following: true,
                  can_message: true,
                },
              ],
            }
          : { id: "call-id" },
      ),
    );
    render(<ReaderPresence storyId="story-id" chapterId="chapter-id" />);
    fireEvent.click(
      await screen.findByRole("button", { name: "2 reading here" }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Video" }));
    await waitFor(() =>
      expect(mocks.push).toHaveBeenCalledWith("/calls/call-id"),
    );
    expect(mocks.platformRequest).toHaveBeenCalledWith(
      "me/calls",
      expect.objectContaining({ method: "POST" }),
    );
  });
});
