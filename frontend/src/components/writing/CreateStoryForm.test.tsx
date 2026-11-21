import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CreateStoryForm } from "./CreateStoryForm";

const storyId = "123e4567-e89b-42d3-a456-426614174000";
const mocks = vi.hoisted(() => ({
  createTextStory: vi.fn(),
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

const story = {
  id: storyId,
  title: "The Violet Road",
  synopsis: "A complete synopsis.",
  coverUrl: "",
  genreId: null,
  genreName: "",
  ownerName: "Writer",
  ownerProfileId: null,
  ownerUserId: null,
  status: "draft" as const,
  publishedAt: null,
  createdAt: "",
  updatedAt: "",
  chapters: [],
};

describe("CreateStoryForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.createTextStory.mockResolvedValue(story);
    mocks.uploadTextStoryCover.mockResolvedValue({
      ...story,
      coverUrl: "/uploaded-cover.png",
    });
  });

  it("creates the draft then uploads its selected cover", async () => {
    render(<CreateStoryForm genres={[]} />);
    fireEvent.change(screen.getByLabelText("Story title"), {
      target: { value: "The Violet Road" },
    });
    fireEvent.change(screen.getByLabelText("Synopsis"), {
      target: { value: "A complete synopsis." },
    });
    const image = new File(["image"], "cover.webp", { type: "image/webp" });
    fireEvent.change(screen.getByLabelText("Choose cover image"), {
      target: { files: [image] },
    });
    expect(
      screen.getByLabelText("Choose cover image").closest(".image-dropzone"),
    ).toHaveClass("image-dropzone--compact");
    fireEvent.click(screen.getByRole("button", { name: "Create free draft" }));

    await waitFor(() => expect(mocks.createTextStory).toHaveBeenCalled());
    expect(mocks.uploadTextStoryCover).toHaveBeenCalledWith(storyId, image);
    await waitFor(() =>
      expect(mocks.push).toHaveBeenCalledWith(`/stories/manage/${storyId}`),
    );
    expect(screen.queryByLabelText(/cover image URL/i)).not.toBeInTheDocument();
  });
});
