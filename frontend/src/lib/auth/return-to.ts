export function safeReturnTo(value: string | null | undefined): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return "/account";
  }

  if (
    value.includes("\\") ||
    [...value].some((character) => character.charCodeAt(0) < 32)
  ) {
    return "/account";
  }

  try {
    const parsed = new URL(value, "https://danivix.invalid");
    return parsed.origin === "https://danivix.invalid"
      ? `${parsed.pathname}${parsed.search}${parsed.hash}`
      : "/account";
  } catch {
    return "/account";
  }
}
