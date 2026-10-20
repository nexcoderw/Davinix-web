import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import HomePage from "./page";

describe("public landing page", () => {
  it("is available without session data and links to login", () => {
    render(<HomePage />);
    expect(
      screen.getByRole("heading", { name: "Stories become worlds." }),
    ).toBeVisible();
    expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute(
      "href",
      "/login",
    );
  });
});
