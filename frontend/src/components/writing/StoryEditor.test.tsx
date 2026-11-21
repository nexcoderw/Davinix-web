import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { StoryEditor } from "./StoryEditor";
import type { TextStory } from "@/lib/writing/types";

const mocks = vi.hoisted(() => ({
  getOwnedTextStory: vi.fn(),
  updateTextStory: vi.fn(),
  updateTextChapter: vi.fn(),
  addTextChapter: vi.fn(),
  deleteTextChapter: vi.fn(),
  reorderTextChapters: vi.fn(),
  publishTextStory: vi.fn(),
  uploadTextStoryCover: vi.fn(),
  push: vi.fn(),
}));

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: mocks.push }) }));
vi.mock("@/lib/writing/client", async () => {
  const actual = await vi.importActual<typeof import("@/lib/writing/client")>(
    "@/lib/writing/client",
  );
  return { ...actual, ...mocks };
});

const story: TextStory = {
  id: "123e4567-e89b-42d3-a456-426614174000",
  title: "The Paper Kingdom",
  synopsis: "A complete synopsis.",
  coverUrl: "",
  genreId: null,
  genreName: "",
  ownerName: "Writer",
  ownerProfileId: null,
  ownerUserId: null,
  status: "draft",
  publishedAt: null,
  createdAt: "",
  updatedAt: "",
  chapters: [],
};

describe("StoryEditor", () => {
  beforeEach(() => {
    mocks.getOwnedTextStory.mockResolvedValue(story);
    mocks.updateTextStory.mockResolvedValue(story);
    mocks.updateTextChapter.mockResolvedValue(undefined);
    mocks.uploadTextStoryCover.mockResolvedValue({
      ...story,
      coverUrl: "/uploaded-cover.png",
    });
    mocks.publishTextStory.mockResolvedValue({
      ...story,
      status: "published",
    });
    window.confirm = vi.fn(() => true);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  it("debounces autosave and reports backend-confirmed saved state", async () => {
    render(<StoryEditor storyId={story.id} genres={[]} />);
    const title = await screen.findByLabelText("Title");
    vi.useFakeTimers();
    fireEvent.change(title, { target: { value: "The Living Map" } });
    expect(screen.getByText("Unsaved changes")).toBeVisible();
    await act(async () => {
      vi.advanceTimersByTime(1_000);
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(mocks.updateTextStory).toHaveBeenCalledWith(
      story.id,
      expect.objectContaining({ title: "The Living Map" }),
      expect.any(AbortSignal),
    );
    expect(screen.getByText("Saved")).toBeVisible();
  });

  it("keeps failed changes unsaved and warns before navigation", async () => {
    const { WritingError } = await import("@/lib/writing/client");
    mocks.updateTextStory.mockRejectedValueOnce(
      new WritingError("The network is unavailable.", 503),
    );
    render(<StoryEditor storyId={story.id} genres={[]} />);
    const title = await screen.findByLabelText("Title");
    fireEvent.change(title, { target: { value: "Unsaved title" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(screen.getByText("Save failed")).toBeVisible());
    expect(screen.getByRole("alert")).toHaveTextContent(
      "The network is unavailable.",
    );
    const event = new Event("beforeunload", { cancelable: true });
    window.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
  });

  it("uploads cover images selected from the dropzone", async () => {
    render(<StoryEditor storyId={story.id} genres={[]} />);
    const input = await screen.findByLabelText("Choose cover image");
    const image = new File(["image"], "cover.png", { type: "image/png" });
    fireEvent.change(input, { target: { files: [image] } });
    await waitFor(() =>
      expect(mocks.uploadTextStoryCover).toHaveBeenCalledWith(story.id, image),
    );
    expect(screen.queryByLabelText(/cover image URL/i)).not.toBeInTheDocument();
  });

  it("publishes a saved draft and opens the reader", async () => {
    render(<StoryEditor storyId={story.id} genres={[]} />);
    await screen.findByLabelText("Title");

    fireEvent.click(screen.getByRole("button", { name: "Publish" }));

    await waitFor(() =>
      expect(mocks.publishTextStory).toHaveBeenCalledWith(story.id),
    );
    expect(mocks.push).toHaveBeenCalledWith(`/stories/read/${story.id}`);
  });

  it.each([
    [401, "Your session expired. Sign in again to continue writing."],
    [403, "You do not have permission to edit this story."],
  ])(
    "explains authentication and ownership failures (%s)",
    async (status, message) => {
      const { WritingError } = await import("@/lib/writing/client");
      mocks.getOwnedTextStory.mockRejectedValueOnce(
        new WritingError("Backend detail is not exposed.", status),
      );
      render(<StoryEditor storyId={story.id} genres={[]} />);
      expect(await screen.findByRole("alert")).toHaveTextContent(message);
    },
  );
});
