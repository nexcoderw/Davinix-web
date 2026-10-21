"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { browserSignIn, BrowserAuthError } from "@/lib/auth/client";

export function LoginForm({ returnTo }: { returnTo: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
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
    <section className="login-card glass-panel" aria-labelledby="login-title">
      <Link className="brand" href="/" aria-label="DANIVIX home">
        DANIVIX
      </Link>
      <span className="eyebrow">WELCOME BACK</span>
      <h1 id="login-title">Enter your world.</h1>
      <p>Sign in with the account managed securely by DANIVIX.</p>
      <form className="login-form" onSubmit={submit} noValidate>
        <div className="field-group">
          <label htmlFor="email">Email address</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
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
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            aria-invalid={Boolean(fields.password)}
            aria-describedby={fields.password ? "password-error" : undefined}
          />
          {fields.password && (
            <span className="field-error" id="password-error">
              {fields.password[0]}
            </span>
          )}
        </div>
        <div className="form-message" role="alert" aria-live="polite">
          {message}
        </div>
        <button
          className="button button--primary button--full"
          type="submit"
          disabled={pending}
        >
          {pending ? "Signing in…" : "Sign in"}
        </button>
      </form>
      <div className="auth-links">
        <Link className="text-link" href="/forgot-password">
          Forgot password?
        </Link>
        <Link className="text-link" href="/signup">
          Create an account
        </Link>
      </div>
      <Link className="text-link" href="/">
        Back to DANIVIX
      </Link>
    </section>
  );
}
