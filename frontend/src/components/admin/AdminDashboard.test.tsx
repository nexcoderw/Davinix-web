import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AdminOverview } from "./AdminOverview";
import { AdminGate, AdminShell } from "./AdminShell";
import { PlatformError } from "@/lib/platform/client";

const mocks = vi.hoisted(() => ({
  pathname: "/admin",
  platformRequest: vi.fn(),
  signOut: vi.fn(),
  replace: vi.fn(),
  refresh: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  usePathname: () => mocks.pathname,
  useRouter: () => ({ replace: mocks.replace, refresh: mocks.refresh }),
}));

vi.mock("@/lib/platform/client", async () => {
  const actual = await vi.importActual<typeof import("@/lib/platform/client")>(
    "@/lib/platform/client",
  );
  return { ...actual, platformRequest: mocks.platformRequest };
});

vi.mock("@/lib/auth/client", async () => {
  const actual =
    await vi.importActual<typeof import("@/lib/auth/client")>(
      "@/lib/auth/client",
    );
  return { ...actual, browserSignOut: mocks.signOut };
});

const admin = {
  id: "admin-1",
  email: "admin@danivix.test",
  display_name: "DANIVIX Admin",
  avatar_url: "",
  role: "administrator",
};

const overview = {
  range_days: 30,
  total_users: 1280,
  total_stories: 84,
  published_stories: 51,
  draft_stories: 33,
  total_episodes: 240,
  recent_activity: [
    {
      id: "activity-1",
      actor_email: admin.email,
      action: "story.publish",
      target_type: "text_story",
      target_identifier: "story-1",
      outcome: "succeeded",
      reason: "Editorial approval",
      created_at: "2026-10-30T08:00:00Z",
    },
  ],
};

describe("admin dashboard foundation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.pathname = "/admin";
  });

  it("renders the protected shell and all requested navigation", async () => {
    mocks.platformRequest.mockResolvedValue({ user: admin });
    render(
      <AdminGate>
        <div>Protected dashboard</div>
      </AdminGate>,
    );

    expect(await screen.findByText("Protected dashboard")).toBeVisible();
    expect(
      screen.getByRole("navigation", { name: "Admin navigation" }),
    ).toBeVisible();
    for (const label of [
      "Overview",
      "Stories",
      "Episodes",
      "Characters",
      "Categories",
      "Media Library",
      "Users",
      "Settings",
    ]) {
      expect(screen.getByRole("link", { name: label })).toBeVisible();
    }
    expect(mocks.platformRequest).toHaveBeenCalledWith("admin/access");
  });

  it("does not render dashboard content when Django denies access", async () => {
    mocks.platformRequest.mockRejectedValue(
      new PlatformError("You do not have permission.", 403),
    );
    render(
      <AdminGate>
        <div>Protected dashboard</div>
      </AdminGate>,
    );

    expect(
      await screen.findByRole("heading", {
        name: "Administrator permission is required.",
      }),
    ).toBeVisible();
    expect(screen.queryByText("Protected dashboard")).not.toBeInTheDocument();
  });

  it("renders authoritative overview metrics and recent activity", async () => {
    mocks.platformRequest.mockResolvedValue(overview);
    render(<AdminOverview />);

    expect(await screen.findByText("1,280")).toBeVisible();
    expect(screen.getByText("84")).toBeVisible();
    expect(screen.getByText("51")).toBeVisible();
    expect(screen.getByText("33")).toBeVisible();
    expect(screen.getByText("240")).toBeVisible();
    expect(screen.getByText("story publish")).toBeVisible();
  });

  it("renders an empty activity state and can retry a failed overview", async () => {
    mocks.platformRequest
      .mockRejectedValueOnce(new PlatformError("Service unavailable.", 503))
      .mockResolvedValueOnce({ ...overview, recent_activity: [] });
    render(<AdminOverview />);

    fireEvent.click(await screen.findByRole("button", { name: "Try again" }));
    expect(
      await screen.findByText("No recent administrative activity"),
    ).toBeVisible();
    expect(mocks.platformRequest).toHaveBeenCalledTimes(2);
  });

  it("signs out through the existing secure session adapter", async () => {
    mocks.signOut.mockResolvedValue(undefined);
    render(<AdminShell user={admin}>Dashboard</AdminShell>);

    fireEvent.click(screen.getByText("DANIVIX Admin").closest("summary")!);
    fireEvent.click(screen.getByRole("button", { name: "Sign out" }));
    await waitFor(() => expect(mocks.signOut).toHaveBeenCalledOnce());
    expect(mocks.replace).toHaveBeenCalledWith("/login");
  });
});
