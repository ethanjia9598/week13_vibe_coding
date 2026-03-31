import { parseCookies } from "./cookies";
import { AppError } from "./errors";
import { SESSION_COOKIE_NAME } from "./env";
import { getUserBySessionToken, type PublicUser } from "./services/auth";

export async function getViewerFromCookieHeader(
  cookieHeader: string | null,
): Promise<PublicUser | null> {
  const cookies = parseCookies(cookieHeader);
  const token = cookies[SESSION_COOKIE_NAME];
  if (!token) return null;
  return getUserBySessionToken(token);
}

export function requireViewer(viewer: PublicUser | null): PublicUser {
  if (!viewer) throw new AppError("AUTH_REQUIRED", "Authentication required", { status: 401 });
  return viewer;
}

