import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { OnboardingFlow } from "./OnboardingFlow";

const { replace, currentUser, updateUser } = vi.hoisted(() => ({
  replace: vi.fn(),
  currentUser: vi.fn(),
  updateUser: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace }),
}));

vi.mock("@/lib/auth/client", async () => {
  const actual =
    await vi.importActual<typeof import("@/lib/auth/client")>(
      "@/lib/auth/client",
    );
  return {
    ...actual,
    browserCurrentUser: currentUser,
    browserUpdateUser: updateUser,
  };
});

const user = {
  id: "viewer-1",
  email: "viewer@example.com",
  username: "viewer",
  displayName: "Javier",
  bio: "",
  avatarUrl: "",
  coverUrl: "",
  role: "viewer",
};

describe("OnboardingFlow", () => {
  beforeEach(() => {
    localStorage.clear();
    replace.mockReset();
    currentUser.mockReset().mockResolvedValue(user);
    updateUser.mockReset().mockResolvedValue(user);
  });

  it("completes the supported profile and local preference journey", async () => {
    render(<OnboardingFlow />);

    expect(
      await screen.findByRole("heading", { name: "Let's create your profile" }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));

    expect(
      await screen.findByRole("heading", { name: "Make it yours" }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));

    expect(
      await screen.findByRole("heading", {
        name: "What do you love watching?",
      }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Action" }));
    fireEvent.click(screen.getByRole("button", { name: "Fantasy" }));
    fireEvent.click(screen.getByRole("button", { name: "Drama" }));
    fireEvent.click(screen.getByRole("button", { name: "Finish setup" }));

    expect(
      await screen.findByRole("heading", {
        name: "Welcome to DANIVIX, Javier!",
      }),
    ).toBeInTheDocument();
    expect(updateUser).toHaveBeenCalledTimes(2);
    expect(
      JSON.parse(
        localStorage.getItem("danivix_onboarding_preferences") ?? "{}",
      ),
    ).toEqual({
      interests: ["Action", "Fantasy", "Drama"],
      creatorIntent: "watch",
      complete: true,
    });
  });

  it("returns unauthenticated viewers to login", async () => {
    const { BrowserAuthError } = await import("@/lib/auth/client");
    currentUser.mockRejectedValue(new BrowserAuthError("Sign in", 401));

    render(<OnboardingFlow />);

    await waitFor(() =>
      expect(replace).toHaveBeenCalledWith("/login?returnTo=%2Fonboarding"),
    );
  });
});
