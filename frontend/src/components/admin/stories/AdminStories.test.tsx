import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AdminStoryEditor } from "./AdminStoryEditor";
import { AdminStoryManager } from "./AdminStoryManager";
import { AdminStoryPreview } from "./AdminStoryPreview";

const mocks = vi.hoisted(() => ({
  list: vi.fn(),
  options: vi.fn(),
  get: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  transition: vi.fn(),
  remove: vi.fn(),
  replace: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: mocks.replace }),
}));

vi.mock("@/lib/admin/stories", async () => {
  const actual = await vi.importActual<typeof import("@/lib/admin/stories")>(
    "@/lib/admin/stories",
  );
  return {
    ...actual,
    listAdminStories: mocks.list,
    getAdminStoryOptions: mocks.options,
    getAdminStory: mocks.get,
    createAdminStory: mocks.create,
    updateAdminStory: mocks.update,
    transitionAdminStory: mocks.transition,
    deleteAdminStory: mocks.remove,
  };
});

const options = {
  genres: [{ id: "genre-1", name: "African Fantasy" }],
  statuses: [
    { value: "draft", label: "Draft" },
    { value: "published", label: "Published" },
    { value: "archived", label: "Archived" },
  ],
  story_types: [
    { value: "serial", label: "Serialized story" },
    { value: "novel", label: "Novel" },
  ],
  age_ratings: [
    { value: "13+", label: "13+" },
    { value: "16+", label: "16+" },
  ],
  image_uploads: {
    enabled: false,
    slots: ["cover", "banner", "thumbnail"],
    detail: "Managed image uploads will be enabled by the media phase.",
  },
};

const story = {
  id: "123e4567-e89b-42d3-a456-426614174000",
  title: "Whispers of the Volcano",
  short_description:
    "A warrior follows a forbidden signal beneath an ancient mountain.",
  synopsis: "A hidden city changes the fate of a volcanic kingdom.",
  genre_id: "genre-1",
  genre_name: "African Fantasy",
  author_name: "Amara N.",
  author_email: "amara@example.com",
  episode_count: 1,
  cover_image_url: "",
  status: "draft" as const,
  story_type: "serial",
  language: "English",
  age_rating: "13+",
  main_characters: "Nia — a determined warrior.",
  story_world: "A kingdom beneath a volcano.",
  themes: "Courage, legacy",
  content_warnings: "Fantasy violence",
  published_at: null,
  created_at: "2026-10-30T09:00:00Z",
  updated_at: "2026-10-30T09:00:00Z",
  chapters: [
    {
      id: "episode-1",
      title: "The Call",
      content: "Nia hears the mountain speak at sunrise.",
      position: 0,
    },
  ],
};

describe("admin story management", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.options.mockResolvedValue(options);
    mocks.get.mockResolvedValue(story);
    mocks.list.mockResolvedValue({
      count: 1,
      next: null,
      previous: null,
      results: [story],
    });
    mocks.create.mockResolvedValue(story);
    mocks.update.mockResolvedValue(story);
    mocks.transition.mockResolvedValue({ ...story, status: "published" });
    mocks.remove.mockResolvedValue(undefined);
  });

  it("renders the story library with filters, metadata and actions", async () => {
    render(<AdminStoryManager />);

    expect(await screen.findByText(story.title)).toBeVisible();
    expect(screen.getAllByText("African Fantasy")).toHaveLength(2);
    expect(screen.getByText("Amara N.")).toBeVisible();
    expect(screen.getByText("draft")).toBeVisible();
    expect(screen.getByRole("link", { name: "Create story" })).toHaveAttribute(
      "href",
      "/admin/stories/create",
    );

    fireEvent.change(screen.getByLabelText("Filter by status"), {
      target: { value: "draft" },
    });
    await waitFor(() =>
      expect(mocks.list).toHaveBeenLastCalledWith(
        expect.objectContaining({ status: "draft" }),
      ),
    );
  });

  it("requires structured fields before creating a draft", async () => {
    render(<AdminStoryEditor />);
    expect(
      await screen.findByRole("heading", { name: "Create a new story" }),
    ).toBeVisible();

    fireEvent.click(screen.getAllByRole("button", { name: "Save draft" })[0]);
    expect(await screen.findByText("Story title is required.")).toBeVisible();
    expect(screen.getByText("Add a short description.")).toBeVisible();
    expect(screen.getByText("Add the full synopsis.")).toBeVisible();
    expect(screen.getByText("Choose a genre.")).toBeVisible();
    expect(mocks.create).not.toHaveBeenCalled();
  });

  it("creates a draft through the protected admin client", async () => {
    render(<AdminStoryEditor />);
    await screen.findByRole("heading", { name: "Create a new story" });

    fireEvent.change(screen.getByLabelText("Story title *"), {
      target: { value: story.title },
    });
    fireEvent.change(screen.getByLabelText(/^Short description/), {
      target: { value: story.short_description },
    });
    fireEvent.change(screen.getByLabelText(/^Full synopsis/), {
      target: { value: story.synopsis },
    });
    fireEvent.change(screen.getByLabelText("Genre *"), {
      target: { value: "genre-1" },
    });
    fireEvent.click(screen.getAllByRole("button", { name: "Save draft" })[0]);

    await waitFor(() => expect(mocks.create).toHaveBeenCalledOnce());
    expect(mocks.create).toHaveBeenCalledWith(
      expect.objectContaining({
        title: story.title,
        genre_id: "genre-1",
        language: "English",
      }),
    );
    expect(mocks.replace).toHaveBeenCalledWith(
      `/admin/stories/${story.id}/edit`,
    );
  });

  it("requires an audit reason and typed title before deletion", async () => {
    render(<AdminStoryManager />);
    await screen.findByText(story.title);
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));

    const confirm = screen.getByRole("button", { name: "Delete permanently" });
    expect(confirm).toBeDisabled();
    fireEvent.change(screen.getByLabelText(/^Reason/), {
      target: { value: "Duplicate editorial record" },
    });
    fireEvent.change(
      screen.getByLabelText(`Type “${story.title}” to confirm`),
      {
        target: { value: story.title },
      },
    );
    fireEvent.click(confirm);
    await waitFor(() =>
      expect(mocks.remove).toHaveBeenCalledWith(
        story.id,
        "Duplicate editorial record",
      ),
    );
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
  });

  it("previews story details and episodes without publishing a draft", async () => {
    render(<AdminStoryPreview storyId={story.id} />);

    expect(
      await screen.findByRole("heading", { name: story.title }),
    ).toBeVisible();
    expect(screen.getByText("The Call")).toBeVisible();
    expect(screen.getByText("Courage, legacy")).toBeVisible();
    expect(screen.getByRole("link", { name: "Edit story" })).toHaveAttribute(
      "href",
      `/admin/stories/${story.id}/edit`,
    );
  });
});
