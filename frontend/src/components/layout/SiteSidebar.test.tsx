import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SiteSidebar } from "./SiteSidebar";
import { MobileNavigationDrawer } from "./MobileNavigationDrawer";

vi.mock("next/navigation", () => ({
  usePathname: () => "/library",
}));

const user = {
  id: "1",
  email: "reader@example.com",
  username: "reader",
  displayName: "Reader",
  bio: "",
  avatarUrl: "",
  coverUrl: "",
  role: "viewer",
  emailVerified: true,
};

describe("application navigation", () => {
  it("renders real route groups and marks the active route", () => {
    render(<SiteSidebar user={user} />);
    expect(screen.getByRole("link", { name: "My library" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("link", { name: "Messages" })).toHaveAttribute(
      "href",
      "/messages",
    );
    expect(screen.getByRole("link", { name: "Profile" })).toHaveAttribute(
      "href",
      "/account",
    );
  });

  it("dismisses the mobile drawer with Escape", () => {
    const onClose = vi.fn();
    const triggerRef = { current: null };
    render(
      <MobileNavigationDrawer
        open
        user={user}
        onClose={onClose}
        triggerRef={triggerRef}
      />,
    );
    expect(
      screen.getByRole("dialog", { name: "Navigation menu" }),
    ).toBeVisible();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).toHaveBeenCalledOnce();
  });
});
