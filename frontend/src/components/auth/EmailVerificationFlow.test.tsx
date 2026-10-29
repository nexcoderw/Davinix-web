import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { EmailVerificationForm, SignUpForm } from "./AccountAccessForms";

const replace = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace, refresh: vi.fn() }),
}));

describe("email verification flow", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    replace.mockReset();
  });

  it("routes a newly registered viewer to verification feedback", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ csrfToken: "csrf" }), { status: 200 }),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            user: { email: "viewer@example.com" },
            verification_required: true,
            verification_email_sent: true,
          }),
          { status: 201 },
        ),
      );

    render(<SignUpForm />);
    fireEvent.change(screen.getByLabelText("Full name"), {
      target: { value: "DANIVIX Viewer" },
    });
    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "viewer@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "A-strong-password-938!" },
    });
    fireEvent.change(screen.getByLabelText("Confirm password"), {
      target: { value: "A-strong-password-938!" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));

    await waitFor(() =>
      expect(replace).toHaveBeenCalledWith(
        "/verify-email?email=viewer%40example.com&sent=1",
      ),
    );
  });

  it("shows mismatched passwords without sending registration", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    render(<SignUpForm />);
    fireEvent.change(screen.getByLabelText("Full name"), {
      target: { value: "DANIVIX Viewer" },
    });
    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "viewer@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "A-strong-password-938!" },
    });
    fireEvent.change(screen.getByLabelText("Confirm password"), {
      target: { value: "Different-password-729!" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Passwords do not match.",
    );
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("shows backend field errors instead of the generic detail", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ csrfToken: "csrf" }), { status: 200 }),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            code: "validation_error",
            detail: "The request could not be completed.",
            fields: {
              email: ["An account already uses this email address."],
            },
          }),
          { status: 400 },
        ),
      );
    render(<SignUpForm />);
    fireEvent.change(screen.getByLabelText("Full name"), {
      target: { value: "DANIVIX Viewer" },
    });
    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "viewer@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "A-strong-password-938!" },
    });
    fireEvent.change(screen.getByLabelText("Confirm password"), {
      target: { value: "A-strong-password-938!" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "An account already uses this email address.",
    );
  });

  it("verifies a signed link and offers the login continuation", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ csrfToken: "csrf" }), { status: 200 }),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ detail: "Email verification complete." }),
          { status: 200 },
        ),
      );

    render(
      <EmailVerificationForm
        token="signed-token"
        initialEmail=""
        initialDeliverySucceeded
      />,
    );

    expect(screen.getByText(/securely validate/u)).toBeVisible();
    expect(
      await screen.findByRole("heading", { name: "Email verified" }),
    ).toBeVisible();
    expect(
      screen.getByRole("link", { name: "Continue to log in" }),
    ).toHaveAttribute("href", "/login?verified=1");
    expect(fetchSpy.mock.calls[1][0]).toBe(
      "/api/auth/email-verification/confirm",
    );
  });

  it("shows invalid or expired link errors and can request a replacement", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ csrfToken: "csrf-one" }), {
          status: 200,
        }),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ detail: "This verification link has expired." }),
          { status: 400 },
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
            detail:
              "If an unverified account exists, a new verification link will be delivered.",
          }),
          { status: 202 },
        ),
      );

    render(
      <EmailVerificationForm
        token="expired-token"
        initialEmail="viewer@example.com"
        initialDeliverySucceeded
      />,
    );
    expect(await screen.findByRole("alert")).toHaveTextContent("expired");
    fireEvent.click(
      screen.getByRole("button", { name: "Resend verification email" }),
    );
    await waitFor(() =>
      expect(screen.queryByRole("alert")).not.toBeInTheDocument(),
    );
    expect(screen.getByText(/unverified account exists/u)).toBeVisible();
  });
});
