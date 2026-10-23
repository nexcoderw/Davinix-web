import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { StudioProject, StudioScript } from "@/lib/studio/types";
import { StudioWorkspace } from "./StudioWorkspace";

const mocks = vi.hoisted(() => ({
  replace: vi.fn(),
  getProject: vi.fn(),
  getScript: vi.fn(),
  listCharacters: vi.fn(),
  listScenes: vi.fn(),
  listJobs: vi.fn(),
  listExports: vi.fn(),
  getPublication: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  usePathname: () => "/studio/projects/project-1",
  useRouter: () => ({ replace: mocks.replace }),
  useSearchParams: () => new URLSearchParams("stage=script"),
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

  it("connects the project workflow stages through the route query", async () => {
    render(<StudioWorkspace projectId={project.id} />);
    expect(await screen.findByText("Connected script screen")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: /Character Builder/i }));
    expect(screen.getByText("Connected character screen")).toBeVisible();
    expect(mocks.replace).toHaveBeenCalledWith(
      "/studio/projects/project-1?stage=characters",
    );
  });
});
