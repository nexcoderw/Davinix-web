import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { CSRF_COOKIE } from "@/lib/auth/csrf";
import { GET } from "./route";

describe("CSRF token route", () => {
  it("reuses the current browser token so concurrent writes stay valid", async () => {
    const request = new NextRequest("http://localhost:3000/api/auth/csrf", {
      headers: { cookie: `${CSRF_COOKIE}=stable-token` },
    });

    const response = GET(request);

    await expect(response.json()).resolves.toEqual({
      csrfToken: "stable-token",
    });
    expect(response.headers.get("set-cookie")).toBeNull();
  });

  it("creates a cookie when the browser has no token", async () => {
    const response = GET(
      new NextRequest("http://localhost:3000/api/auth/csrf"),
    );
    const body = (await response.json()) as { csrfToken: string };

    expect(body.csrfToken).toHaveLength(43);
    expect(response.headers.get("set-cookie")).toContain(CSRF_COOKIE);
  });
});
