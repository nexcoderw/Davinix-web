"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  browserConfirmEmailVerification,
  browserConfirmPasswordReset,
  browserRegister,
  browserRequestPasswordReset,
  browserResendVerification,
  browserVerifyPasswordResetCode,
} from "@/lib/auth/client";

export function SignUpForm() {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  async function create(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password") ?? "");
    const confirmPassword = String(form.get("confirmPassword") ?? "");
    setMessage("");
    if (password !== confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }
    setPending(true);
    try {
      const result = await browserRegister({
        fullName: String(form.get("fullName") ?? ""),
        email: String(form.get("email") ?? ""),
        password,
        confirmPassword,
      });
      const params = new URLSearchParams({
        email: result.user.email,
        sent: result.verificationEmailSent ? "1" : "0",
      });
      router.replace(`/verify-email?${params.toString()}`);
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
    <section
      className="auth-form-panel auth-form-panel--light"
      aria-labelledby="signup-title"
    >
      <div className="auth-form-panel__inner">
        <div className="auth-heading">
          <h1 id="signup-title">Create your account</h1>
          <p>
            Join DANIVIX to stream, create and discover extraordinary stories.
          </p>
        </div>
        <form className="login-form" onSubmit={create}>
          <div className="field-group">
            <label htmlFor="signup-name">Full name</label>
            <input
              id="signup-name"
              name="fullName"
              autoComplete="name"
              maxLength={80}
              placeholder="Jane Doe"
              required
            />
          </div>
          <div className="field-group">
            <label htmlFor="signup-email">
              Email<span className="sr-only"> address</span>
            </label>
            <input
              id="signup-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              required
            />
          </div>
          <div className="field-group">
            <label htmlFor="signup-password">Password</label>
            <div className="password-control">
              <input
                id="signup-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                minLength={8}
                placeholder="Create a strong password"
                required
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
          </div>
          <div className="field-group">
            <label htmlFor="signup-confirm-password">Confirm password</label>
            <div className="password-control">
              <input
                id="signup-confirm-password"
                name="confirmPassword"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                minLength={8}
                placeholder="Repeat your password"
                required
              />
              <button
                className="password-toggle"
                type="button"
                aria-label={showPassword ? "Hide passwords" : "Show passwords"}
                aria-pressed={showPassword}
                onClick={() => setShowPassword((visible) => !visible)}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M2.8 12s3.35-5 9.2-5 9.2 5 9.2 5-3.35 5-9.2 5-9.2-5-9.2-5Z" />
                  <circle cx="12" cy="12" r="2.6" />
                </svg>
              </button>
            </div>
          </div>
          <p className="auth-legal-copy">
            Registration creates a Viewer account. Staff access is never granted
            here.
          </p>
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
        <p className="auth-switch-copy">
          Already a member?{" "}
          <Link className="auth-inline-link" href="/login">
            Log in
          </Link>
          <span aria-hidden="true"> · </span>
          <Link className="auth-inline-link" href="/verify-email">
            Resend verification
          </Link>
        </p>
      </div>
    </section>
  );
}

export function PasswordResetRequestForm() {
  const router = useRouter();
  const [stage, setStage] = useState<"email" | "verify" | "reset">("email");
  const [email, setEmail] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [secondsRemaining, setSecondsRemaining] = useState(60);
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function requestReset(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    try {
      const form = new FormData(event.currentTarget);
      const requestedEmail = String(form.get("email") ?? "").trim();
      const result = await browserRequestPasswordReset(requestedEmail);
      setEmail(requestedEmail);
      setStage("verify");
      setSecondsRemaining(60);
      setMessage(
        result.detail ||
          "If an eligible account exists, a verification code has been sent.",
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

  useEffect(() => {
    if (stage !== "verify" || secondsRemaining <= 0) return;
    const timer = window.setTimeout(
      () => setSecondsRemaining((seconds) => seconds - 1),
      1000,
    );
    return () => window.clearTimeout(timer);
  }, [stage, secondsRemaining]);

  async function verifyCode(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setMessage("");
    try {
      const result = await browserVerifyPasswordResetCode(
        email,
        String(form.get("code") ?? "").trim(),
      );
      setResetToken(result.resetToken);
      setStage("reset");
      setMessage("");
    } catch (reason) {
      setMessage(
        reason instanceof Error
          ? reason.message
          : "The verification code is invalid or expired.",
      );
    } finally {
      setPending(false);
    }
  }

  async function confirmReset(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setMessage("");
    try {
      await browserConfirmPasswordReset({
        resetToken,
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
    } finally {
      setPending(false);
    }
  }

  async function resendCode() {
    setPending(true);
    setMessage("");
    try {
      const result = await browserRequestPasswordReset(email);
      setSecondsRemaining(60);
      setMessage(
        result.detail ||
          "If an eligible account exists, a new verification code has been sent.",
      );
    } catch (reason) {
      setMessage(
        reason instanceof Error
          ? reason.message
          : "A new verification code could not be sent.",
      );
    } finally {
      setPending(false);
    }
  }

  if (stage === "verify") {
    return (
      <section className="auth-recovery-card" aria-labelledby="verify-title">
        <div className="auth-icon-orb" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <rect x="3.5" y="5.5" width="17" height="13" rx="2.5" />
            <path d="m5 8 7 5 7-5" />
          </svg>
        </div>
        <div className="auth-heading auth-heading--centered">
          <h1 id="verify-title">Check your email</h1>
          <p>Enter the six-digit code sent to {email}.</p>
        </div>
        <form className="login-form" onSubmit={verifyCode}>
          <div className="field-group">
            <label htmlFor="reset-code">Verification code</label>
            <input
              className="auth-code-input"
              id="reset-code"
              name="code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              minLength={6}
              maxLength={6}
              placeholder="000000"
              autoFocus
              required
            />
          </div>
          <p className="auth-legal-copy" aria-live="polite">
            {secondsRemaining > 0
              ? `Code expires in ${secondsRemaining} seconds.`
              : "This code has expired. Request a new code."}
          </p>
          {message ? (
            <div className="form-message auth-reset-message" role="status">
              {message}
            </div>
          ) : null}
          <button
            className="button button--primary button--full"
            disabled={pending || secondsRemaining <= 0}
          >
            {pending ? "Verifying…" : "Verify code"}
          </button>
        </form>
        <div className="auth-reset-options">
          <button
            type="button"
            onClick={() => void resendCode()}
            disabled={pending}
          >
            Resend code
          </button>
          <span aria-hidden="true">|</span>
          <button
            type="button"
            onClick={() => {
              setStage("email");
              setMessage("");
            }}
          >
            Change email
          </button>
        </div>
        <Link className="auth-card-back" href="/login">
          <span aria-hidden="true">←</span> Back to log in
        </Link>
      </section>
    );
  }

  if (stage === "reset") {
    return (
      <section
        className="auth-recovery-card"
        aria-labelledby="new-password-title"
      >
        <div className="auth-icon-orb" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <rect x="4" y="10" width="16" height="11" rx="2.5" />
            <path d="M7.5 10V7.5a4.5 4.5 0 0 1 9 0V10M12 14v3" />
          </svg>
        </div>
        <div className="auth-heading auth-heading--centered">
          <h1 id="new-password-title">Choose a new password</h1>
          <p>Your code is verified. Create a strong new password.</p>
        </div>
        <form className="login-form" onSubmit={confirmReset}>
          <div className="field-group">
            <label htmlFor="reset-new-password">New password</label>
            <div className="password-control">
              <input
                id="reset-new-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                minLength={8}
                placeholder="Create a strong password"
                required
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
          </div>
          <div className="field-group">
            <label htmlFor="reset-confirm-password">Confirm password</label>
            <input
              id="reset-confirm-password"
              name="confirmPassword"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              minLength={8}
              placeholder="Repeat your new password"
              required
            />
          </div>
          {message ? (
            <div className="form-message" role="alert">
              {message}
            </div>
          ) : null}
          <button
            className="button button--primary button--full"
            disabled={pending}
          >
            {pending ? "Resetting…" : "Reset password"}
          </button>
        </form>
      </section>
    );
  }

  return (
    <section className="auth-recovery-card" aria-labelledby="reset-title">
      <div className="auth-icon-orb" aria-hidden="true">
        <svg viewBox="0 0 24 24">
          <circle cx="8.4" cy="15.6" r="3.3" />
          <path d="m10.8 13.2 6.9-6.9m0 0 2 2m-2-2-1.6-1.6m-7.2 13.2-2.1 2.1m-1.7-1.7 2.1-2.1" />
        </svg>
      </div>
      <div className="auth-heading auth-heading--centered">
        <h1 id="reset-title">Reset your password</h1>
        <p>Enter your email to receive a secure verification code.</p>
      </div>
      <form className="login-form" onSubmit={requestReset}>
        <div className="field-group">
          <label htmlFor="reset-email">
            Email<span className="sr-only"> address</span>
          </label>
          <input
            id="reset-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            required
          />
        </div>
        {message ? (
          <div className="form-message" role="status">
            {message}
          </div>
        ) : null}
        <button
          className="button button--primary button--full"
          disabled={pending}
        >
          {pending ? "Sending…" : "Send verification code"}
        </button>
      </form>
      <div className="auth-card-divider" aria-hidden="true" />
      <Link className="auth-card-back" href="/login">
        <span aria-hidden="true">←</span> Back to log in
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
  const [pending, setPending] = useState(false);
  async function reset(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setMessage("");
    try {
      await browserConfirmPasswordReset({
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
    } finally {
      setPending(false);
    }
  }
  return (
    <section className="auth-recovery-card" aria-labelledby="confirm-title">
      <div className="auth-icon-orb" aria-hidden="true">
        <svg viewBox="0 0 24 24">
          <rect x="4" y="10" width="16" height="11" rx="2.5" />
          <path d="M7.5 10V7.5a4.5 4.5 0 0 1 9 0V10M12 14v3" />
        </svg>
      </div>
      <div className="auth-heading auth-heading--centered">
        <h1 id="confirm-title">Choose a new password</h1>
        <p>Use at least eight characters for your new password.</p>
      </div>
      {!uid || !token ? (
        <div className="form-message" role="alert">
          This reset link is incomplete. Request a new link to continue.
        </div>
      ) : (
        <form className="login-form" onSubmit={reset}>
          <div className="field-group">
            <label htmlFor="new-password">New password</label>
            <input
              id="new-password"
              name="password"
              type="password"
              autoComplete="new-password"
              minLength={8}
              placeholder="Create a strong password"
              required
            />
          </div>
          <div className="field-group">
            <label htmlFor="confirm-password">Confirm password</label>
            <input
              id="confirm-password"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              minLength={8}
              placeholder="Repeat your new password"
              required
            />
          </div>
          {message ? (
            <div className="form-message" role="alert">
              {message}
            </div>
          ) : null}
          <button
            className="button button--primary button--full"
            disabled={pending}
          >
            {pending ? "Resetting…" : "Reset password"}
          </button>
        </form>
      )}
      <div className="auth-card-divider" aria-hidden="true" />
      <Link className="auth-card-back" href="/forgot-password">
        <span aria-hidden="true">←</span> Request another link
      </Link>
    </section>
  );
}

export function EmailVerificationForm({
  token,
  initialEmail,
  initialDeliverySucceeded,
}: {
  token: string;
  initialEmail: string;
  initialDeliverySucceeded: boolean;
}) {
  const started = useRef(false);
  const [email, setEmail] = useState(initialEmail);
  const [state, setState] = useState<
    "checking" | "waiting" | "verified" | "error"
  >(token ? "checking" : "waiting");
  const [message, setMessage] = useState(
    token
      ? "Verifying your email address…"
      : initialDeliverySucceeded
        ? "We sent a secure verification link to your email."
        : "We could not send the first email. Request a new verification link below.",
  );
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!token || started.current) return;
    started.current = true;
    void browserConfirmEmailVerification(token)
      .then(() => {
        setState("verified");
        setMessage("Your email is verified. You can now sign in.");
      })
      .catch((reason: unknown) => {
        setState("error");
        setMessage(
          reason instanceof Error
            ? reason.message
            : "This verification link is invalid or expired.",
        );
      });
  }, [token]);

  async function resend(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    try {
      const result = await browserResendVerification(email.trim());
      setState("waiting");
      setMessage(result.detail);
    } catch (reason) {
      setState("error");
      setMessage(
        reason instanceof Error
          ? reason.message
          : "A new verification link could not be requested.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <section
      className="auth-recovery-card"
      aria-labelledby="email-verification-title"
    >
      <div className="auth-icon-orb" aria-hidden="true">
        <svg viewBox="0 0 24 24">
          <rect x="3.5" y="5.5" width="17" height="13" rx="2.5" />
          <path d="m5 8 7 5 7-5" />
        </svg>
      </div>
      <div className="auth-heading auth-heading--centered">
        <h1 id="email-verification-title">
          {state === "verified" ? "Email verified" : "Check your inbox"}
        </h1>
        <p>{message}</p>
      </div>
      {state === "checking" ? (
        <div className="form-message" role="status" aria-live="polite">
          Please wait while we securely validate your link.
        </div>
      ) : null}
      {state === "verified" ? (
        <Link
          className="button button--primary button--full"
          href="/login?verified=1"
        >
          Continue to log in
        </Link>
      ) : (
        <form className="login-form" onSubmit={resend}>
          <div className="field-group">
            <label htmlFor="verification-email">Email address</label>
            <input
              id="verification-email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>
          {state === "error" ? (
            <div className="form-message" role="alert">
              {message}
            </div>
          ) : null}
          <button
            className="button button--primary button--full"
            disabled={pending}
          >
            {pending ? "Sending…" : "Resend verification email"}
          </button>
        </form>
      )}
      <div className="auth-card-divider" aria-hidden="true" />
      <Link className="auth-card-back" href="/login">
        <span aria-hidden="true">←</span> Back to log in
      </Link>
    </section>
  );
}
