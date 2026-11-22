import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PlatformError } from "@/lib/platform/client";
import { MessagesHub } from "./MessagesHub";

const mocks = vi.hoisted(() => ({
  platformRequest: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("@/lib/platform/client", async () => {
  const actual = await vi.importActual<typeof import("@/lib/platform/client")>(
    "@/lib/platform/client",
  );
  return { ...actual, platformRequest: mocks.platformRequest };
});

describe("MessagesHub", () => {
  beforeEach(() => vi.clearAllMocks());

  it("shows the backend error instead of claiming the user is signed out", async () => {
    mocks.platformRequest.mockRejectedValue(
      new PlatformError("DANIVIX is temporarily unavailable.", 503),
    );

    render(<MessagesHub />);

    expect(
      await screen.findByText("DANIVIX is temporarily unavailable."),
    ).toBeVisible();
    expect(screen.queryByText(/sign in to open/i)).not.toBeInTheDocument();
  });

  it("uses session-expired guidance only for an authentication failure", async () => {
    mocks.platformRequest.mockRejectedValue(
      new PlatformError("Sign in to continue.", 401),
    );

    render(<MessagesHub />);

    expect(
      await screen.findByText(
        "Your session expired. Refresh the page or sign in again.",
      ),
    ).toBeVisible();
  });
});
