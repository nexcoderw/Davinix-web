import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { StudioDashboard } from "./StudioDashboard";

const mocks = vi.hoisted(() => ({
  listProjects: vi.fn(),
  listSourceStories: vi.fn(),
  platformRequest: vi.fn(),
}));

vi.mock("@/lib/studio/client", async () => {
  const actual = await vi.importActual<typeof import("@/lib/studio/client")>(
    "@/lib/studio/client",
  );
  return { ...actual, ...mocks };
});

vi.mock("@/lib/platform/client", async () => {
  const actual = await vi.importActual<typeof import("@/lib/platform/client")>(
    "@/lib/platform/client",
  );
  return { ...actual, platformRequest: mocks.platformRequest };
});

describe("StudioDashboard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.listProjects.mockResolvedValue([]);
    mocks.listSourceStories.mockResolvedValue([]);
    mocks.platformRequest.mockResolvedValue({
      available_credits: 24,
      reserved_credits: 0,
      transactions: [],
    });
  });

  it("renders the cinematic workspace with authoritative wallet state", async () => {
    render(<StudioDashboard />);
    expect(
      screen.getByRole("heading", { name: "Bring your story to life." }),
    ).toBeVisible();
    expect(screen.getByText("What will you create today?")).toBeVisible();
    expect(await screen.findByText("24 credits")).toBeVisible();
    expect(screen.getByText("No movie projects")).toBeVisible();
    expect(screen.getByText("No source stories yet")).toBeVisible();
  });
});
