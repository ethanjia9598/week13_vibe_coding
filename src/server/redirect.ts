export function safeRedirectPath(
  request: Request,
  raw: unknown,
  fallbackPath: string,
): string {
  const direct = typeof raw === "string" ? raw.trim() : "";
  if (direct.startsWith("/") && !direct.startsWith("//")) return direct;

  const referer = request.headers.get("referer");
  if (referer) {
    try {
      const refUrl = new URL(referer);
      const currentUrl = new URL(request.url);
      if (refUrl.origin === currentUrl.origin) {
        return `${refUrl.pathname}${refUrl.search}`;
      }
    } catch {
      // ignore
    }
  }

  if (fallbackPath.startsWith("/") && !fallbackPath.startsWith("//")) return fallbackPath;
  return "/";
}

