import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PasswordResetRequestForm } from "./AccountAccessForms";

const replace = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace, refresh: vi.fn() }),
}));

describe("PasswordResetRequestForm", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    replace.mockReset();
  });

  it("requests an email code and resets the password with that code", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ csrfToken: "csrf-one" }), {
          status: 200,
        }),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            detail:
              "If an eligible account exists, a verification code and password reset instructions will be delivered.",
          }),
          { status: 202 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ csrfToken: "csrf-two" }), {
          status: 200,
        }),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            detail: "Verification code accepted.",
            reset_token: "signed-reset-ticket",
          }),
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ csrfToken: "csrf-three" }), {
          status: 200,
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ detail: "Password reset complete." }), {
          status: 200,
        }),
      );

    render(<PasswordResetRequestForm />);
    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "viewer@example.com" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: "Send verification code" }),
    );

    expect(
      await screen.findByRole("heading", { name: "Check your email" }),
    ).toBeVisible();
    expect(screen.getByText(/viewer@example\.com/u)).toBeVisible();

    fireEvent.change(screen.getByLabelText("Verification code"), {
      target: { value: "482193" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Verify code" }));

    expect(
      await screen.findByRole("heading", { name: "Choose a new password" }),
    ).toBeVisible();
    fireEvent.change(screen.getByLabelText("New password"), {
      target: { value: "New-password-729!" },
    });
    fireEvent.change(screen.getByLabelText("Confirm password"), {
      target: { value: "New-password-729!" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Reset password" }));

    await waitFor(() => expect(replace).toHaveBeenCalledWith("/login?reset=1"));
    const verification = fetchSpy.mock.calls[3];
    expect(verification[0]).toBe("/api/auth/password-reset/verify-code");
    expect(JSON.parse(String((verification[1] as RequestInit).body))).toEqual({
      email: "viewer@example.com",
      code: "482193",
    });
    const confirmation = fetchSpy.mock.calls[5];
    expect(confirmation[0]).toBe("/api/auth/password-reset/confirm");
    expect(JSON.parse(String((confirmation[1] as RequestInit).body))).toEqual({
      resetToken: "signed-reset-ticket",
      password: "New-password-729!",
      confirmPassword: "New-password-729!",
    });
  });

  it("lets the viewer return to the email step", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ csrfToken: "csrf" }), { status: 200 }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ detail: "Instructions sent." }), {
          status: 202,
        }),
      );
    render(<PasswordResetRequestForm />);
    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "viewer@example.com" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: "Send verification code" }),
    );
    await screen.findByRole("heading", { name: "Check your email" });

    fireEvent.click(screen.getByRole("button", { name: "Change email" }));
    expect(
      screen.getByRole("heading", { name: "Reset your password" }),
    ).toBeVisible();
  });
});
