import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GenerationControl } from "./GenerationControl";

const mocks = vi.hoisted(() => ({
  estimateGeneration: vi.fn(),
  startGeneration: vi.fn(),
}));
vi.mock("@/lib/studio/client", async () => {
  const actual = await vi.importActual<typeof import("@/lib/studio/client")>(
    "@/lib/studio/client",
  );
  return { ...actual, ...mocks };
});

const estimate = {
  generationType: "script" as const,
  sceneId: null,
  creditCost: 5,
  availableCredits: 20,
  reservedCredits: 0,
  providerIdentifier: "configured-provider",
  isMock: false,
  generationAvailable: true,
  pricingSource: "configured_credit_schedule",
  notice: "The final cost is validated again.",
  limits: { maxSceneDurationSeconds: 30, maxActiveJobs: 2, maxProjectJobs: 50 },
};

describe("GenerationControl", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.confirm = vi.fn(() => true);
    mocks.estimateGeneration.mockResolvedValue(estimate);
    mocks.startGeneration.mockResolvedValue({ id: "job-id" });
  });

  it("requires an estimate and explicit confirmation before submission", async () => {
    const onStarted = vi.fn();
    render(
      <GenerationControl
        generationType="script"
        label="screenplay proposal"
        onStarted={onStarted}
        projectId="project-id"
        projectTitle="Signal"
        prompt="Draft it"
      />,
    );
    expect(mocks.startGeneration).not.toHaveBeenCalled();
    fireEvent.click(
      screen.getByRole("button", { name: "Estimate screenplay proposal" }),
    );
    expect(await screen.findByText("5 credits")).toBeVisible();
    expect(mocks.startGeneration).not.toHaveBeenCalled();
    fireEvent.click(
      screen.getByRole("button", { name: "Confirm 5-credit generation" }),
    );
    await waitFor(() => expect(mocks.startGeneration).toHaveBeenCalledTimes(1));
    expect(window.confirm).toHaveBeenCalledWith(
      expect.stringContaining("Signal"),
    );
    expect(onStarted).toHaveBeenCalled();
  });

  it("shows an honest unavailable state without a submission action", async () => {
    mocks.estimateGeneration.mockResolvedValue({
      ...estimate,
      generationAvailable: false,
      providerIdentifier: "unavailable",
      notice: "No approved AI provider is configured.",
    });
    const onContinueAsStory = vi.fn();
    render(
      <GenerationControl
        generationType="script"
        label="screenplay proposal"
        onStarted={vi.fn()}
        projectId="project-id"
        projectTitle="Signal"
        prompt="Draft it"
        onContinueAsStory={onContinueAsStory}
      />,
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Estimate screenplay proposal" }),
    );
    expect(
      await screen.findByText(
        "Generation is currently unavailable. Your project and edits are preserved.",
      ),
    ).toBeVisible();
    expect(
      screen.queryByRole("button", { name: /confirm .* generation/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Buy AI credits" }),
    ).toHaveAttribute("href", "/billing#ai-credits");
    fireEvent.click(
      screen.getByRole("button", { name: "Continue as free story" }),
    );
    expect(onContinueAsStory).toHaveBeenCalledTimes(1);
    expect(mocks.startGeneration).not.toHaveBeenCalled();
  });
});
