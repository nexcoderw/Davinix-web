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
    return new BrowserAuthError(
      body.detail || "Something went wrong.",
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
  return ((await response.json()) as { user: AuthenticatedUser }).user;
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
  avatarUrl: string;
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

export async function browserSignOut(): Promise<void> {
  const csrf = await browserCsrfToken();
  const response = await fetch("/api/auth/logout", {
    method: "POST",
    credentials: "same-origin",
    headers: { "x-csrf-token": csrf },
  });
  if (!response.ok) throw await readError(response);
}
