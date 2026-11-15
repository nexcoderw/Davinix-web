import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { StudioDashboard } from "./StudioDashboard";

const mocks = vi.hoisted(() => ({
  listSourceStories: vi.fn(),
}));

vi.mock("@/lib/studio/client", async () => {
  const actual = await vi.importActual<typeof import("@/lib/studio/client")>(
    "@/lib/studio/client",
  );
  return { ...actual, ...mocks };
});

describe("StudioDashboard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.listSourceStories.mockResolvedValue([]);
  });

  it("renders the free writing workspace without credits or video generation", async () => {
    render(<StudioDashboard />);
    expect(
      screen.getByRole("heading", { name: "Write stories worth entering." }),
    ).toBeVisible();
    expect(screen.getByText("Your next chapter starts here.")).toBeVisible();
    expect(
      await screen.findByText("Your first page is waiting."),
    ).toBeVisible();
    expect(screen.getByText("No credits or generation fees")).toBeVisible();
    expect(screen.queryByText(/movie projects/i)).not.toBeInTheDocument();
  });
});
