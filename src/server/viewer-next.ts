import { cookies } from "next/headers";

import { SESSION_COOKIE_NAME } from "./env";
import { getUserBySessionToken } from "./services/auth";

export async function getViewer() {
  const token = (await cookies()).get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return getUserBySessionToken(token);
}
