"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AuthBrand } from "@/components/auth/AuthLayout";
import { browserSignIn, BrowserAuthError } from "@/lib/auth/client";

export function LoginForm({ returnTo }: { returnTo: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [fields, setFields] = useState<Record<string, string[]>>({});

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setFields({});
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    const invalid: Record<string, string[]> = {};
    if (!/^\S+@\S+\.\S+$/u.test(email))
      invalid.email = ["Enter a valid email address."];
    if (!password) invalid.password = ["Enter your password."];
    if (Object.keys(invalid).length) {
      setFields(invalid);
      setMessage("Check the highlighted fields.");
      return;
    }

    setPending(true);
    try {
      await browserSignIn({ email, password });
      router.replace(returnTo);
      router.refresh();
    } catch (error) {
      if (error instanceof BrowserAuthError) {
        setMessage(error.message);
        setFields(error.fields ?? {});
      } else {
        setMessage(
          "We could not reach DANIVIX. Check your connection and try again.",
        );
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <section
      className="auth-form-panel auth-form-panel--dark"
      aria-labelledby="login-title"
    >
      <div className="auth-form-panel__inner">
        <AuthBrand tone="light" />
        <div className="auth-heading">
          <h1 id="login-title">Welcome back</h1>
          <p>Sign in to continue your journey on DANIVIX.</p>
        </div>
        <form className="login-form" onSubmit={submit} noValidate>
          <div className="field-group">
            <label htmlFor="email">
              Email<span className="sr-only"> address</span>
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              aria-invalid={Boolean(fields.email)}
              aria-describedby={fields.email ? "email-error" : undefined}
            />
            {fields.email && (
              <span className="field-error" id="email-error">
                {fields.email[0]}
              </span>
            )}
          </div>
          <div className="field-group">
            <label htmlFor="password">Password</label>
            <div className="password-control">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Your password"
                aria-invalid={Boolean(fields.password)}
                aria-describedby={
                  fields.password ? "password-error" : undefined
                }
              />
              <button
                className="password-toggle"
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                onClick={() => setShowPassword((visible) => !visible)}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M2.8 12s3.35-5 9.2-5 9.2 5 9.2 5-3.35 5-9.2 5-9.2-5-9.2-5Z" />
                  <circle cx="12" cy="12" r="2.6" />
                </svg>
              </button>
            </div>
            {fields.password && (
              <span className="field-error" id="password-error">
                {fields.password[0]}
              </span>
            )}
          </div>
          <div className="auth-form-meta">
            <span />
            <Link className="auth-inline-link" href="/forgot-password">
              Forgot password?
            </Link>
          </div>
          <div className="form-message" role="alert" aria-live="polite">
            {message}
          </div>
          <button
            className="button button--primary button--full"
            type="submit"
            disabled={pending}
            aria-label={pending ? "Signing in" : "Sign in"}
          >
            {pending ? "Signing in…" : "Log in"}
          </button>
        </form>
        <p className="auth-switch-copy">
          Don&apos;t have an account?{" "}
          <Link className="auth-inline-link" href="/signup">
            Sign up
          </Link>
        </p>
        <p className="auth-switch-copy">
          Still waiting for verification?{" "}
          <Link className="auth-inline-link" href="/verify-email">
            Resend email
          </Link>
        </p>
      </div>
    </section>
  );
}
