import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  ACCESS_COOKIE,
  AuthenticationError,
  REFRESH_COOKIE,
  getCurrentUser,
  authenticatedRequest,
  signIn,
  signOut,
  type SessionCookies,
} from "./session";

class MemoryCookies implements SessionCookies {
  values = new Map<
    string,
    { value: string; options?: Record<string, unknown> }
  >();
  get(name: string) {
    return this.values.get(name);
  }
  set(name: string, value: string, options: Record<string, unknown>) {
    this.values.set(name, { value, options });
  }
  delete(name: string) {
    this.values.delete(name);
  }
}

const user = {
  id: 7,
  email: "viewer@example.com",
  username: "viewer",
  display_name: "Viewer",
  bio: "",
  avatar_url: "",
  role: "viewer",
};

describe("server session adapter", () => {
  beforeEach(() => {
    process.env.DJANGO_API_BASE_URL = "http://django.test/api/v1";
  });
  afterEach(() => {
    vi.restoreAllMocks();
    delete process.env.DJANGO_API_BASE_URL;
  });

  it("creates secure HttpOnly cookies without exposing tokens in the returned user", async () => {
    const jar = new MemoryCookies();
    const fetcher = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          access: "access-secret",
          refresh: "refresh-secret",
          user,
        }),
        { status: 200 },
      ),
    );
    const result = await signIn(
      jar,
      { email: user.email, password: "password" },
      fetcher,
    );

    expect(result).toEqual(
      expect.objectContaining({ email: user.email, displayName: "Viewer" }),
    );
    expect(JSON.stringify(result)).not.toContain("secret");
    expect(jar.values.get(ACCESS_COOKIE)).toEqual(
      expect.objectContaining({
        value: "access-secret",
        options: expect.objectContaining({
          httpOnly: true,
          sameSite: "lax",
          path: "/",
        }),
      }),
    );
    expect(jar.values.get(REFRESH_COOKIE)?.options).toEqual(
      expect.objectContaining({ httpOnly: true, maxAge: 604800 }),
    );
  });

  it("returns a safe generic error for invalid credentials", async () => {
    const fetcher = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ detail: "sensitive backend body" }), {
        status: 400,
      }),
    );
    await expect(
      signIn(
        new MemoryCookies(),
        { email: user.email, password: "wrong" },
        fetcher,
      ),
    ).rejects.toEqual(
      expect.objectContaining({
        status: 401,
        message: "The email or password is incorrect.",
      }),
    );
  });

  it("tells a correctly authenticated unverified viewer to verify email", async () => {
    const fetcher = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          fields: { email: ["Verify your email address before signing in."] },
        }),
        { status: 400 },
      ),
    );
    await expect(
      signIn(
        new MemoryCookies(),
        { email: user.email, password: "correct-password" },
        fetcher,
      ),
    ).rejects.toEqual(
      expect.objectContaining({
        status: 403,
        message: "Verify your email address before signing in.",
      }),
    );
  });

  it("restores the current user from an access cookie", async () => {
    const jar = new MemoryCookies();
    jar.set(ACCESS_COOKIE, "access", {});
    const fetcher = vi
      .fn()
      .mockResolvedValue(new Response(JSON.stringify(user), { status: 200 }));
    await expect(getCurrentUser(jar, fetcher)).resolves.toEqual(
      expect.objectContaining({ username: "viewer" }),
    );
    expect(fetcher).toHaveBeenCalledWith(
      expect.stringContaining("auth/me/"),
      expect.objectContaining({
        headers: expect.objectContaining({ authorization: "Bearer access" }),
      }),
    );
  });

  it("rotates an expired access token once and retries current user", async () => {
    const jar = new MemoryCookies();
    jar.set(ACCESS_COOKIE, "expired", {});
    jar.set(REFRESH_COOKIE, "refresh-old", {});
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(new Response(null, { status: 401 }))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ access: "access-new", refresh: "refresh-new" }),
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify(user), { status: 200 }),
      );
    await expect(getCurrentUser(jar, fetcher)).resolves.toEqual(
      expect.objectContaining({ id: "7" }),
    );
    expect(jar.get(ACCESS_COOKIE)?.value).toBe("access-new");
    expect(jar.get(REFRESH_COOKIE)?.value).toBe("refresh-new");
    expect(fetcher).toHaveBeenCalledTimes(3);
  });

  it("clears cookies when the refresh token is invalid", async () => {
    const jar = new MemoryCookies();
    jar.set(ACCESS_COOKIE, "expired", {});
    jar.set(REFRESH_COOKIE, "invalid", {});
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(new Response(null, { status: 401 }))
      .mockResolvedValueOnce(new Response(null, { status: 401 }));
    await expect(getCurrentUser(jar, fetcher)).rejects.toBeInstanceOf(
      AuthenticationError,
    );
    expect(jar.get(ACCESS_COOKIE)).toBeUndefined();
    expect(jar.get(REFRESH_COOKIE)).toBeUndefined();
  });

  it("requests backend revocation and always clears local session", async () => {
    const jar = new MemoryCookies();
    jar.set(ACCESS_COOKIE, "access", {});
    jar.set(REFRESH_COOKIE, "refresh", {});
    const fetcher = vi
      .fn()
      .mockResolvedValue(new Response(null, { status: 204 }));
    await signOut(jar, fetcher);
    expect(fetcher).toHaveBeenCalledWith(
      expect.stringContaining("auth/logout/"),
      expect.objectContaining({ body: JSON.stringify({ refresh: "refresh" }) }),
    );
    expect(jar.values.size).toBe(0);
  });

  it("proxies authenticated backend requests without exposing the token", async () => {
    const jar = new MemoryCookies();
    jar.set(ACCESS_COOKIE, "access-secret", {});
    const fetcher = vi
      .fn()
      .mockResolvedValue(new Response("ok", { status: 200 }));
    const response = await authenticatedRequest(
      jar,
      "playback/sessions/",
      { method: "POST" },
      fetcher,
    );
    expect(await response.text()).toBe("ok");
    expect(fetcher).toHaveBeenCalledWith(
      "http://django.test/api/v1/playback/sessions/",
      expect.objectContaining({
        headers: expect.objectContaining({
          authorization: "Bearer access-secret",
        }),
      }),
    );
  });

  it("preserves the session when an authenticated action is forbidden", async () => {
    const jar = new MemoryCookies();
    jar.set(ACCESS_COOKIE, "access", {});
    jar.set(REFRESH_COOKIE, "refresh", {});
    const fetcher = vi
      .fn()
      .mockResolvedValue(new Response(null, { status: 403 }));
    await authenticatedRequest(jar, "playback/sessions/", {}, fetcher);
    expect(jar.get(ACCESS_COOKIE)?.value).toBe("access");
    expect(jar.get(REFRESH_COOKIE)?.value).toBe("refresh");
  });
});
