import { render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MobileNavigation } from "./MobileNavigation";
import { SiteHeader } from "./SiteHeader";
import * as authClient from "@/lib/auth/client";

describe("shared site navigation", () => {
  afterEach(() => vi.restoreAllMocks());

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
    for (const label of ["Home", "Explore", "Search", "Create"]) {
      expect(desktop).toHaveTextContent(label);
      expect(mobile).toHaveTextContent(label);
    }
    expect(desktop).toHaveTextContent("My Library");
    expect(mobile).toHaveTextContent("Library");
    expect(screen.getAllByRole("link", { name: "Explore" })[0]).toHaveAttribute(
      "href",
      "/explore",
    );
    expect(screen.getAllByRole("link", { name: "Search" })[0]).toHaveAttribute(
      "href",
      "/search",
    );
    expect(
      screen.getAllByRole("link", { name: /library/i })[0],
    ).toHaveAttribute("href", "/library");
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
      role: "viewer",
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
