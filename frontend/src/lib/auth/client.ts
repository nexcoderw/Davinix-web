import type { ApiErrorBody, AuthenticatedUser, Credentials } from "./types";

export class BrowserAuthError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly fields?: Record<string, string[]>,
  ) {
    super(message);
    this.name = "BrowserAuthError";
  }
}

async function readError(response: Response): Promise<BrowserAuthError> {
  try {
    const body = (await response.json()) as ApiErrorBody;
    const fieldMessage = Object.values(body.fields ?? {})
      .flat()
      .find((message) => typeof message === "string" && message.length > 0);
    return new BrowserAuthError(
      fieldMessage || body.detail || "Something went wrong.",
      response.status,
      body.fields,
    );
  } catch {
    return new BrowserAuthError(
      "Something went wrong. Please try again.",
      response.status,
    );
  }
}

async function browserAuthPost<T>(path: string, body: unknown): Promise<T> {
  const csrf = await browserCsrfToken();
  const response = await fetch(path, {
    method: "POST",
    credentials: "same-origin",
    headers: { "content-type": "application/json", "x-csrf-token": csrf },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw await readError(response);
  return (await response.json()) as T;
}

export async function browserCsrfToken(): Promise<string> {
  const response = await fetch("/api/auth/csrf", {
    credentials: "same-origin",
    cache: "no-store",
  });
  if (!response.ok) throw await readError(response);
  const body = (await response.json()) as { csrfToken?: string };
  if (!body.csrfToken)
    throw new BrowserAuthError("The security check could not start.", 503);
  return body.csrfToken;
}

export async function browserSignIn(
  credentials: Credentials,
): Promise<AuthenticatedUser> {
  const csrf = await browserCsrfToken();
  const response = await fetch("/api/auth/login", {
    method: "POST",
    credentials: "same-origin",
    headers: { "content-type": "application/json", "x-csrf-token": csrf },
    body: JSON.stringify(credentials),
  });
  if (!response.ok) throw await readError(response);
  const user = ((await response.json()) as { user: AuthenticatedUser }).user;
  window.dispatchEvent(
    new CustomEvent("danivix:profile-updated", { detail: user }),
  );
  return user;
}

export interface RegistrationResult {
  user: { email: string };
  verificationRequired: boolean;
  verificationEmailSent: boolean;
}

export async function browserRegister(input: {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
}): Promise<RegistrationResult> {
  const result = await browserAuthPost<{
    user: { email: string };
    verification_required: boolean;
    verification_email_sent: boolean;
  }>("/api/auth/register", input);
  return {
    user: result.user,
    verificationRequired: result.verification_required,
    verificationEmailSent: result.verification_email_sent,
  };
}

export function browserResendVerification(email: string) {
  return browserAuthPost<{ detail: string }>(
    "/api/auth/email-verification/resend",
    { email },
  );
}

export function browserConfirmEmailVerification(token: string) {
  return browserAuthPost<{ detail: string }>(
    "/api/auth/email-verification/confirm",
    { token },
  );
}

export function browserRequestPasswordReset(email: string) {
  return browserAuthPost<{ detail: string }>("/api/auth/password-reset", {
    email,
  });
}

export async function browserVerifyPasswordResetCode(
  email: string,
  code: string,
): Promise<{ detail: string; resetToken: string }> {
  const result = await browserAuthPost<{
    detail: string;
    reset_token: string;
  }>("/api/auth/password-reset/verify-code", { email, code });
  return { detail: result.detail, resetToken: result.reset_token };
}

export function browserConfirmPasswordReset(input: {
  resetToken?: string;
  uid?: string;
  token?: string;
  password: string;
  confirmPassword: string;
}) {
  return browserAuthPost<{ detail: string }>(
    "/api/auth/password-reset/confirm",
    input,
  );
}

export async function browserCurrentUser(): Promise<AuthenticatedUser> {
  const response = await fetch("/api/auth/me", {
    credentials: "same-origin",
    cache: "no-store",
  });
  if (!response.ok) throw await readError(response);
  return ((await response.json()) as { user: AuthenticatedUser }).user;
}

export async function browserUpdateUser(input: {
  displayName: string;
  bio: string;
  avatarUrl?: string;
}): Promise<AuthenticatedUser> {
  const csrf = await browserCsrfToken();
  const response = await fetch("/api/auth/me", {
    method: "PATCH",
    credentials: "same-origin",
    headers: { "content-type": "application/json", "x-csrf-token": csrf },
    body: JSON.stringify(input),
  });
  if (!response.ok) throw await readError(response);
  return ((await response.json()) as { user: AuthenticatedUser }).user;
}

export async function browserUploadProfileImage(
  file: File,
  kind: "avatar" | "cover",
): Promise<AuthenticatedUser> {
  const csrf = await browserCsrfToken();
  const body = new FormData();
  body.set("file", file);
  body.set("kind", kind);
  const response = await fetch("/api/auth/profile-image", {
    method: "POST",
    credentials: "same-origin",
    headers: { "x-csrf-token": csrf },
    body,
  });
  if (!response.ok) throw await readError(response);
  const user = ((await response.json()) as { user: AuthenticatedUser }).user;
  window.dispatchEvent(
    new CustomEvent("danivix:profile-updated", { detail: user }),
  );
  return user;
}

export async function browserSignOut(): Promise<void> {
  const csrf = await browserCsrfToken();
  const response = await fetch("/api/auth/logout", {
    method: "POST",
    credentials: "same-origin",
    headers: { "x-csrf-token": csrf },
  });
  if (!response.ok) throw await readError(response);
  window.dispatchEvent(new Event("danivix:profile-cleared"));
}
