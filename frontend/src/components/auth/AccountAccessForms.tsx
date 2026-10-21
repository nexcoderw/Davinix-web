"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { browserCsrfToken } from "@/lib/auth/client";

async function submit(
  path: string,
  body: unknown,
): Promise<{ detail?: string }> {
  const csrf = await browserCsrfToken();
  const response = await fetch(path, {
    method: "POST",
    headers: { "content-type": "application/json", "x-csrf-token": csrf },
    credentials: "same-origin",
    body: JSON.stringify(body),
  });
  const value = (await response.json()) as { detail?: string };
  if (!response.ok)
    throw new Error(value.detail || "The request could not be completed.");
  return value;
}

export function SignUpForm() {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  async function create(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setMessage("");
    try {
      await submit("/api/auth/register", {
        fullName: String(form.get("fullName") ?? ""),
        email: String(form.get("email") ?? ""),
        password: String(form.get("password") ?? ""),
      });
      router.replace("/login?registered=1");
    } catch (reason) {
      setMessage(
        reason instanceof Error
          ? reason.message
          : "Your account could not be created.",
      );
    } finally {
      setPending(false);
    }
  }
  return (
    <section className="login-card glass-panel">
      <Link className="brand" href="/">
        DANIVIX
      </Link>
      <span className="eyebrow">JOIN THE STORY</span>
      <h1>Create your account.</h1>
      <p>
        Registration creates a Viewer account. Staff roles cannot be selected
        here.
      </p>
      <form className="login-form" onSubmit={create}>
        <label>
          Full name
          <input name="fullName" autoComplete="name" maxLength={80} required />
        </label>
        <label>
          Email address
          <input name="email" type="email" autoComplete="email" required />
        </label>
        <label>
          Password
          <input
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
          />
        </label>
        {message ? (
          <div className="form-message" role="alert">
            {message}
          </div>
        ) : null}
        <button
          className="button button--primary button--full"
          disabled={pending}
        >
          {pending ? "Creating account…" : "Create account"}
        </button>
      </form>
      <Link className="text-link" href="/login">
        Already have an account? Sign in
      </Link>
    </section>
  );
}

export function PasswordResetRequestForm() {
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  async function requestReset(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    try {
      const form = new FormData(event.currentTarget);
      const result = await submit("/api/auth/password-reset", {
        email: String(form.get("email") ?? ""),
      });
      setMessage(
        result.detail ||
          "If the account is eligible, reset instructions will be sent.",
      );
    } catch (reason) {
      setMessage(
        reason instanceof Error
          ? reason.message
          : "Password reset is unavailable.",
      );
    } finally {
      setPending(false);
    }
  }
  return (
    <section className="login-card glass-panel">
      <Link className="brand" href="/">
        DANIVIX
      </Link>
      <span className="eyebrow">ACCOUNT RECOVERY</span>
      <h1>Reset your password.</h1>
      <p>The response remains the same whether or not an account exists.</p>
      <form className="login-form" onSubmit={requestReset}>
        <label>
          Email address
          <input name="email" type="email" autoComplete="email" required />
        </label>
        {message ? (
          <div className="form-message" role="status">
            {message}
          </div>
        ) : null}
        <button
          className="button button--primary button--full"
          disabled={pending}
        >
          {pending ? "Requesting…" : "Send reset instructions"}
        </button>
      </form>
      <Link className="text-link" href="/login">
        Back to sign in
      </Link>
    </section>
  );
}

export function PasswordResetConfirmForm({
  uid,
  token,
}: {
  uid: string;
  token: string;
}) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  async function reset(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      await submit("/api/auth/password-reset/confirm", {
        uid,
        token,
        password: String(form.get("password") ?? ""),
        confirmPassword: String(form.get("confirmPassword") ?? ""),
      });
      router.replace("/login?reset=1");
    } catch (reason) {
      setMessage(
        reason instanceof Error
          ? reason.message
          : "The password could not be reset.",
      );
    }
  }
  return (
    <section className="login-card glass-panel">
      <Link className="brand" href="/">
        DANIVIX
      </Link>
      <span className="eyebrow">SECURE RESET</span>
      <h1>Choose a new password.</h1>
      {!uid || !token ? (
        <div className="form-message" role="alert">
          This reset link is incomplete.
        </div>
      ) : (
        <form className="login-form" onSubmit={reset}>
          <label>
            New password
            <input
              name="password"
              type="password"
              autoComplete="new-password"
              required
            />
          </label>
          <label>
            Confirm password
            <input
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              required
            />
          </label>
          {message ? (
            <div className="form-message" role="alert">
              {message}
            </div>
          ) : null}
          <button className="button button--primary button--full">
            Reset password
          </button>
        </form>
      )}
    </section>
  );
}
