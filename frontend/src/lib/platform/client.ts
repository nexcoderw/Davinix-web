import { browserCsrfToken } from "@/lib/auth/client";

export class PlatformError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly fields: Record<string, string[]> = {},
  ) {
    super(message);
    this.name = "PlatformError";
  }
}

async function errorFrom(response: Response): Promise<PlatformError> {
  try {
    const body = (await response.json()) as {
      detail?: unknown;
      fields?: Record<string, unknown>;
    };
    const fields = Object.fromEntries(
      Object.entries(body.fields ?? {}).map(([key, value]) => [
        key,
        Array.isArray(value) ? value.map(String) : [String(value)],
      ]),
    );
    return new PlatformError(
      typeof body.detail === "string" ? body.detail : "The request failed.",
      response.status,
      fields,
    );
  } catch {
    return new PlatformError(
      "The request failed. Please try again.",
      response.status,
    );
  }
}

export async function platformRequest<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const method = init.method ?? "GET";
  const headers = new Headers(init.headers);
  if (method !== "GET") headers.set("x-csrf-token", await browserCsrfToken());
  const response = await fetch(`/api/platform/${path.replace(/^\//u, "")}`, {
    ...init,
    headers,
    credentials: "same-origin",
    cache: "no-store",
  });
  if (!response.ok) throw await errorFrom(response);
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export function jsonBody(
  value: unknown,
): Pick<RequestInit, "body" | "headers"> {
  return {
    headers: { "content-type": "application/json" },
    body: JSON.stringify(value),
  };
}

export function resultList<T>(value: unknown): T[] {
  if (Array.isArray(value)) return value as T[];
  if (value && typeof value === "object") {
    const results = (value as { results?: unknown }).results;
    if (Array.isArray(results)) return results as T[];
  }
  return [];
}
