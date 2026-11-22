import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { IncomingCallMonitor } from "./IncomingCallMonitor";

const mocks = vi.hoisted(() => ({ platformRequest: vi.fn(), push: vi.fn() }));

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: mocks.push }) }));
vi.mock("@/lib/platform/client", async () => {
  const actual = await vi.importActual<typeof import("@/lib/platform/client")>(
    "@/lib/platform/client",
  );
  return { ...actual, platformRequest: mocks.platformRequest };
});

const incoming = {
  id: "call-id",
  mode: "video",
  status: "ringing",
  is_caller: false,
  other_member: {
    id: "reader-id",
    username: "mika",
    display_name: "Mika",
    avatar_url: "",
  },
  ice_servers: [],
  created_at: "2026-11-22T12:00:00Z",
  answered_at: null,
  ended_at: null,
};

describe("IncomingCallMonitor", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.platformRequest.mockImplementation((path: string) =>
      Promise.resolve(path.endsWith("incoming") ? incoming : incoming),
    );
  });

  it("shows and accepts an incoming call", async () => {
    render(<IncomingCallMonitor />);
    expect(await screen.findByText("Incoming video call")).toBeVisible();
    expect(screen.getByRole("heading", { name: "Mika" })).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Accept" }));
    await waitFor(() =>
      expect(mocks.push).toHaveBeenCalledWith("/calls/call-id"),
    );
    expect(mocks.platformRequest).toHaveBeenCalledWith(
      "me/calls/call-id/accept",
      expect.objectContaining({ method: "POST" }),
    );
  });
});
