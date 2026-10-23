import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { StudioProject, StudioScript } from "@/lib/studio/types";
import { StudioWorkspace } from "./StudioWorkspace";

const mocks = vi.hoisted(() => ({
  push: vi.fn(),
  getProject: vi.fn(),
  getScript: vi.fn(),
  listCharacters: vi.fn(),
  listScenes: vi.fn(),
  listJobs: vi.fn(),
  listExports: vi.fn(),
  getPublication: vi.fn(),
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

vi.mock("./ScreenplayPanel", () => ({
  ScreenplayPanel: () => <section>Connected script screen</section>,
}));
vi.mock("./WorldGuidePanel", () => ({
  WorldGuidePanel: () => <section>Connected character screen</section>,
}));
vi.mock("./StoryboardPanel", () => ({
  StoryboardPanel: () => <section>Connected scene screen</section>,
}));
vi.mock("./MovieEditorPanel", () => ({
  MovieEditorPanel: () => <section>Connected movie screen</section>,
}));
vi.mock("./AssemblyPanel", () => ({
  AssemblyPanel: () => <section>Connected publish screen</section>,
}));

const project = {
  id: "project-1",
  title: "Whispers of the Volcano",
  status: "draft",
} as StudioProject;

const script = { id: "script-1", content: "", version: 1 } as StudioScript;

describe("StudioWorkspace", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getProject.mockResolvedValue(project);
    mocks.getScript.mockResolvedValue(script);
    mocks.listCharacters.mockResolvedValue([]);
    mocks.listScenes.mockResolvedValue([]);
    mocks.listJobs.mockResolvedValue([]);
    mocks.listExports.mockResolvedValue([]);
    mocks.getPublication.mockResolvedValue(null);
  });

  it("connects every editor through a dedicated project route", async () => {
    const view = render(
      <StudioWorkspace projectId={project.id} stage="script" />,
    );
    expect(await screen.findByText("Connected script screen")).toBeVisible();
    expect(
      screen.getByRole("link", { name: /Script Editor/i }),
    ).toHaveAttribute("href", "/studio/projects/project-1/script-editor");
    expect(
      screen.getByRole("link", { name: /Character Builder/i }),
    ).toHaveAttribute("href", "/studio/projects/project-1/character-builder");
    expect(screen.getByRole("link", { name: /Scene Editor/i })).toHaveAttribute(
      "href",
      "/studio/projects/project-1/scene-editor",
    );
    expect(screen.getByRole("link", { name: /Movie Editor/i })).toHaveAttribute(
      "href",
      "/studio/projects/project-1/movie-editor",
    );
    expect(
      screen.getByRole("link", { name: /Publish Movie/i }),
    ).toHaveAttribute("href", "/studio/projects/project-1/publish-movie");

    view.rerender(
      <StudioWorkspace projectId={project.id} stage="characters" />,
    );
    expect(screen.getByText("Connected character screen")).toBeVisible();
  });

  it("keeps the editor available when supporting project data fails", async () => {
    mocks.listJobs.mockRejectedValueOnce(new Error("temporarily unavailable"));
    render(<StudioWorkspace projectId={project.id} stage="script" />);

    expect(await screen.findByText("Connected script screen")).toBeVisible();
    expect(
      screen.getByText(/supporting project data is temporarily unavailable/i),
    ).toBeVisible();
    expect(
      screen.queryByText("The movie project could not be loaded."),
    ).not.toBeInTheDocument();
  });
});
