import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { StudioProjectForm } from "./StudioProjectForm";

const mocks = vi.hoisted(() => ({
  push: vi.fn(),
  listSourceStories: vi.fn().mockResolvedValue([]),
  createProject: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mocks.push }),
}));

vi.mock("@/lib/studio/client", async () => {
  const actual = await vi.importActual<typeof import("@/lib/studio/client")>(
    "@/lib/studio/client",
  );
  return { ...actual, ...mocks };
});

describe("StudioProjectForm", () => {
  it("presents the cinematic project brief in the reference order", async () => {
    render(
      <StudioProjectForm
        genres={[{ id: "genre-1", name: "Fantasy", slug: "fantasy" }]}
        initialStoryId=""
      />,
    );

    expect(
      await screen.findByRole("heading", {
        name: "Create a New Movie Project",
      }),
    ).toBeVisible();
    expect(screen.getByLabelText("Project Name")).toBeVisible();
    expect(screen.getByLabelText(/Concept Prompt/)).toBeVisible();
    expect(screen.getByLabelText("Genre")).toBeVisible();
    expect(screen.getByLabelText("Duration")).toBeVisible();
    expect(screen.getAllByRole("radio")).toHaveLength(4);
    expect(
      screen.getByRole("button", { name: "Create movie project" }),
    ).toBeVisible();
    await waitFor(() => expect(mocks.listSourceStories).toHaveBeenCalled());
  });
});
