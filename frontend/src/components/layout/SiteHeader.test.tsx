import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MobileNavigation } from "./MobileNavigation";
import { SiteHeader } from "./SiteHeader";
import * as authClient from "@/lib/auth/client";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useRouter: () => ({ push: vi.fn() }),
}));

describe("shared site navigation", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
    document.documentElement.dataset.theme = "dark";
  });

  it("exposes the required desktop and mobile destinations", async () => {
    vi.spyOn(authClient, "browserCurrentUser").mockRejectedValue(
      new Error("signed out"),
    );
    render(
      <>
        <SiteHeader />
        <MobileNavigation />
      </>,
    );
    const desktop = screen.getByRole("navigation", {
      name: "Primary navigation",
    });
    const mobile = screen.getByRole("navigation", {
      name: "Mobile navigation",
    });
    for (const label of ["Home", "Stories", "Write", "Community"]) {
      expect(desktop).toHaveTextContent(label);
    }
    for (const label of ["Home", "Stories", "Write", "Account"]) {
      expect(mobile).toHaveTextContent(label);
    }
    expect(desktop).not.toHaveTextContent("Movies");
    expect(desktop).not.toHaveTextContent("Series");
    expect(desktop).not.toHaveTextContent("Messages");
    expect(mobile).not.toHaveTextContent("Messages");
    expect(
      screen.getAllByRole("link", { name: "Community" })[0],
    ).toHaveAttribute("href", "/community");
    expect(screen.getAllByRole("link", { name: "Stories" })[0]).toHaveAttribute(
      "href",
      "/#recent-stories",
    );
    expect(
      screen.getByRole("button", { name: "Use light mode" }),
    ).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Use light mode" }));
    expect(document.documentElement).toHaveAttribute("data-theme", "light");
    expect(window.localStorage.getItem("danivix-theme")).toBe("light");
    await waitFor(() =>
      expect(screen.getByRole("link", { name: "Sign in" })).toBeVisible(),
    );
  });

  it("shows account access when an authenticated session is restored", async () => {
    vi.spyOn(authClient, "browserCurrentUser").mockResolvedValue({
      id: "1",
      email: "viewer@example.com",
      username: "viewer",
      displayName: "Viewer",
      bio: "",
      avatarUrl: "",
      coverUrl: "",
      role: "viewer",
      emailVerified: true,
    });
    render(<SiteHeader />);
    await waitFor(() =>
      expect(screen.getByRole("link", { name: "Account" })).toHaveAttribute(
        "href",
        "/account",
      ),
    );
    expect(
      screen.queryByRole("link", { name: "Sign in" }),
    ).not.toBeInTheDocument();
  });
});
