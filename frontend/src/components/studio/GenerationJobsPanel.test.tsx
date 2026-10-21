import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GenerationJobsPanel } from "./GenerationJobsPanel";
import type { GenerationJob, StudioProject } from "@/lib/studio/types";

const mocks = vi.hoisted(() => ({
  retryGeneration: vi.fn(),
  cancelGeneration: vi.fn(),
}));
vi.mock("@/lib/studio/client", async () => {
  const actual = await vi.importActual<typeof import("@/lib/studio/client")>(
    "@/lib/studio/client",
  );
  return { ...actual, ...mocks };
});

const project = { id: "project-id", title: "Signal" } as StudioProject;
const job: GenerationJob = {
  id: "12345678-job",
  projectId: project.id,
  sceneId: "scene-id",
  generationType: "scene_video",
  status: "failed",
  providerIdentifier: "mock-development",
  providerOutput: { notice: "Development mock output; no media was created." },
  creditCost: 0,
  failureReason: "Simulated failure.",
  isMock: true,
  createdAt: "",
  completedAt: "",
};

describe("GenerationJobsPanel", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.confirm = vi.fn(() => true);
    mocks.retryGeneration.mockResolvedValue({
      ...job,
      id: "retry-job",
      status: "queued",
    });
  });

  it("labels mock output and retries only after confirmation", async () => {
    const onJobs = vi.fn().mockResolvedValue(undefined);
    render(
      <GenerationJobsPanel
        jobs={[job]}
        onJobs={onJobs}
        onUseProposal={vi.fn()}
        project={project}
      />,
    );
    expect(screen.getByText("SIMULATED — NOT REAL MEDIA")).toBeVisible();
    expect(
      screen.getByText(
        "No verified video asset is attached. A video player is intentionally not shown.",
      ),
    ).toBeVisible();
    expect(mocks.retryGeneration).not.toHaveBeenCalled();
    fireEvent.click(
      screen.getByRole("button", { name: "Retry with confirmation" }),
    );
    await waitFor(() => expect(mocks.retryGeneration).toHaveBeenCalledTimes(1));
    expect(window.confirm).toHaveBeenCalled();
    expect(onJobs).toHaveBeenCalled();
  });
});
