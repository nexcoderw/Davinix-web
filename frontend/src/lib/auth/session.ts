import type { AuthenticatedUser, Credentials } from "./types";

export const ACCESS_COOKIE = "dav_access";
export const REFRESH_COOKIE = "dav_refresh";

interface CookieValue {
  value: string;
}

interface CookieOptions {
  httpOnly?: boolean;
  secure?: boolean;
  sameSite?: "strict" | "lax" | "none";
  path?: string;
  maxAge?: number;
}

export interface SessionCookies {
  get(name: string): CookieValue | undefined;
  set(name: string, value: string, options: CookieOptions): void;
  delete(name: string): void;
}

interface DjangoUser {
  id: string | number;
  email: string;
  username: string;
  display_name?: string;
  bio?: string;
  avatar_url?: string;
  cover_url?: string;
  role: string;
  email_verified?: boolean;
}

interface TokenPair {
  access: string;
  refresh: string;
}

interface LoginResponse extends TokenPair {
  user: DjangoUser;
}

interface RefreshResponse {
  access: string;
  refresh?: string;
}

type Fetcher = typeof fetch;

const pendingRefreshes = new Map<string, Promise<RefreshResponse>>();

export class AuthenticationError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "AuthenticationError";
  }
}

export function apiUrl(path: string): string {
  const base = process.env.DJANGO_API_BASE_URL;
  if (!base)
    throw new AuthenticationError("Authentication is unavailable.", 503);
  return `${base.replace(/\/$/u, "")}/${path.replace(/^\//u, "")}`;
}

export async function authenticatedRequest(
  cookies: SessionCookies,
  path: string,
  init: RequestInit = {},
  fetcher: Fetcher = fetch,
): Promise<Response> {
  let access = cookies.get(ACCESS_COOKIE)?.value;
  if (!access) access = await refreshSession(cookies, fetcher);

  const request = (token: string) =>
    fetcher(apiUrl(path), {
      ...init,
      headers: {
        accept: "application/json",
        ...init.headers,
        authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });

  let response = await request(access);
  if (response.status === 401) {
    access = await refreshSession(cookies, fetcher);
    response = await request(access);
  }
  if (response.status === 401) {
    clearSession(cookies);
  }
  return response;
}

function cookieOptions(maxAge: number): CookieOptions {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge,
  };
}

function saveTokens(cookies: SessionCookies, tokens: TokenPair): void {
  cookies.set(ACCESS_COOKIE, tokens.access, cookieOptions(15 * 60));
  cookies.set(REFRESH_COOKIE, tokens.refresh, cookieOptions(7 * 24 * 60 * 60));
}

export function clearSession(cookies: SessionCookies): void {
  cookies.delete(ACCESS_COOKIE);
  cookies.delete(REFRESH_COOKIE);
}

function toUser(value: DjangoUser): AuthenticatedUser {
  if (
    !value ||
    value.id === undefined ||
    !value.email ||
    !value.username ||
    !value.role
  ) {
    throw new AuthenticationError(
      "The authentication service returned invalid data.",
      502,
    );
  }
  return {
    id: String(value.id),
    email: value.email,
    username: value.username,
    displayName: value.display_name ?? "",
    bio: value.bio ?? "",
    avatarUrl: value.avatar_url ?? "",
    coverUrl: value.cover_url ?? "",
    role: value.role,
    emailVerified: value.email_verified ?? false,
  };
}

async function readJson<T>(response: Response): Promise<T> {
  try {
    return (await response.json()) as T;
  } catch {
    throw new AuthenticationError(
      "The authentication service returned an invalid response.",
      502,
    );
  }
}

export async function signIn(
  cookies: SessionCookies,
  credentials: Credentials,
  fetcher: Fetcher = fetch,
): Promise<AuthenticatedUser> {
  const response = await fetcher(apiUrl("auth/login/"), {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify(credentials),
    cache: "no-store",
  });

  if (!response.ok) {
    if (response.status === 400) {
      try {
        const body = (await response.clone().json()) as {
          fields?: { email?: unknown };
        };
        if (String(body.fields?.email ?? "").includes("Verify your email")) {
          throw new AuthenticationError(
            "Verify your email address before signing in.",
            403,
          );
        }
      } catch (error) {
        if (error instanceof AuthenticationError) throw error;
      }
    }
    throw new AuthenticationError(
      response.status >= 500
        ? "Authentication is temporarily unavailable. Please try again."
        : "The email or password is incorrect.",
      response.status >= 500 ? 503 : 401,
    );
  }

  const result = await readJson<LoginResponse>(response);
  if (!result.access || !result.refresh) {
    throw new AuthenticationError(
      "The authentication service returned invalid data.",
      502,
    );
  }
  saveTokens(cookies, result);
  return toUser(result.user);
}

async function requestRefresh(
  refresh: string,
  fetcher: Fetcher,
): Promise<RefreshResponse> {
  const response = await fetcher(apiUrl("auth/refresh/"), {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({ refresh }),
    cache: "no-store",
  });
  if (!response.ok)
    throw new AuthenticationError("Your session has expired.", 401);
  const result = await readJson<RefreshResponse>(response);
  if (!result.access)
    throw new AuthenticationError("Your session has expired.", 401);
  return result;
}

export async function refreshSession(
  cookies: SessionCookies,
  fetcher: Fetcher = fetch,
): Promise<string> {
  const refresh = cookies.get(REFRESH_COOKIE)?.value;
  if (!refresh) {
    clearSession(cookies);
    throw new AuthenticationError("Your session has expired.", 401);
  }

  let pending = pendingRefreshes.get(refresh);
  if (!pending) {
    pending = requestRefresh(refresh, fetcher);
    pendingRefreshes.set(refresh, pending);
    void pending
      .finally(() => pendingRefreshes.delete(refresh))
      .catch(() => undefined);
  }

  try {
    const tokens = await pending;
    saveTokens(cookies, {
      access: tokens.access,
      refresh: tokens.refresh ?? refresh,
    });
    return tokens.access;
  } catch (error) {
    clearSession(cookies);
    throw error;
  }
}

async function fetchCurrentUser(
  access: string,
  fetcher: Fetcher,
): Promise<Response> {
  return fetcher(apiUrl("auth/me/"), {
    headers: { authorization: `Bearer ${access}`, accept: "application/json" },
    cache: "no-store",
  });
}

export async function getCurrentUser(
  cookies: SessionCookies,
  fetcher: Fetcher = fetch,
): Promise<AuthenticatedUser | null> {
  const access = cookies.get(ACCESS_COOKIE)?.value;
  if (!access) return null;

  let response = await fetchCurrentUser(access, fetcher);
  if (response.status === 401) {
    const refreshedAccess = await refreshSession(cookies, fetcher);
    response = await fetchCurrentUser(refreshedAccess, fetcher);
  }
  if (response.status === 401 || response.status === 403) {
    clearSession(cookies);
    return null;
  }
  if (!response.ok) {
    throw new AuthenticationError(
      "We could not restore your account right now.",
      503,
    );
  }
  return toUser(await readJson<DjangoUser>(response));
}

export function isAuthenticated(cookies: SessionCookies): boolean {
  return Boolean(
    cookies.get(ACCESS_COOKIE)?.value || cookies.get(REFRESH_COOKIE)?.value,
  );
}

export async function signOut(
  cookies: SessionCookies,
  fetcher: Fetcher = fetch,
): Promise<void> {
  const refresh = cookies.get(REFRESH_COOKIE)?.value;
  try {
    if (refresh) {
      await fetcher(apiUrl("auth/logout/"), {
        method: "POST",
        headers: {
          "content-type": "application/json",
          accept: "application/json",
        },
        body: JSON.stringify({ refresh }),
        cache: "no-store",
      });
    }
  } finally {
    clearSession(cookies);
  }
}
