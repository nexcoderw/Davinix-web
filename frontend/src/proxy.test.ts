import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { config, proxy } from "./proxy";

describe("protected route proxy", () => {
  it("redirects an unauthenticated account request with a safe return path", () => {
    const response = proxy(
      new NextRequest("https://danivix.test/account?tab=profile"),
    );
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(
      "https://danivix.test/login?returnTo=%2Faccount%3Ftab%3Dprofile",
    );
  });

  it("allows a request carrying an HttpOnly session cookie", () => {
    const request = new NextRequest("https://danivix.test/account", {
      headers: { cookie: "dav_access=opaque" },
    });
    expect(proxy(request).headers.get("x-middleware-next")).toBe("1");
  });

  it("protects movie watching and interactive reading with their return path", () => {
    for (const path of [
      "/movies/123e4567-e89b-42d3-a456-426614174000/watch",
      "/stories/123e4567-e89b-42d3-a456-426614174000/read",
    ]) {
      const response = proxy(new NextRequest(`https://danivix.test${path}`));
      expect(response.status).toBe(307);
      expect(response.headers.get("location")).toContain(
        `returnTo=${encodeURIComponent(path)}`,
      );
    }
  });

  it("protects story creation, editing, and draft preview routes", () => {
    for (const path of [
      "/stories/new",
      "/stories/manage/123e4567-e89b-42d3-a456-426614174000",
      "/stories/manage/123e4567-e89b-42d3-a456-426614174000/preview",
    ]) {
      const response = proxy(new NextRequest(`https://danivix.test${path}`));
      expect(response.status).toBe(307);
      expect(response.headers.get("location")).toContain(
        `returnTo=${encodeURIComponent(path)}`,
      );
    }
  });

  it("protects the creator Movie Studio", () => {
    for (const path of [
      "/studio",
      "/studio/new?story=123e4567-e89b-42d3-a456-426614174000",
      "/studio/projects/123e4567-e89b-42d3-a456-426614174000",
    ]) {
      const response = proxy(new NextRequest(`https://danivix.test${path}`));
      expect(response.status).toBe(307);
      expect(response.headers.get("location")).toContain(
        `returnTo=${encodeURIComponent(path)}`,
      );
    }
  });

  it("protects account-backed platform surfaces", () => {
    for (const path of [
      "/library",
      "/notifications",
      "/billing",
      "/admin",
      "/movies/123e4567-e89b-42d3-a456-426614174000/community",
    ]) {
      const response = proxy(new NextRequest(`https://danivix.test${path}`));
      expect(response.status).toBe(307);
      expect(response.headers.get("location")).toContain(
        `returnTo=${encodeURIComponent(path)}`,
      );
    }
  });

  it("keeps a published text story reader public", () => {
    expect(config.matcher).not.toContain("/stories/read/:storyId");
  });
});
