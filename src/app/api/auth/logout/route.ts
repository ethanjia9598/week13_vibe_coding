import { NextResponse } from "next/server";

import { parseCookies, serializeCookie } from "@/server/cookies";
import { toErrorResponse } from "@/server/errors";
import { SESSION_COOKIE_NAME } from "@/server/env";
import { assertSameOrigin, wantsHtml } from "@/server/http";
import { logger, logError } from "@/server/logger";
import { deleteSessionByToken } from "@/server/services/auth";

export async function POST(request: Request) {
  const requestId = crypto.randomUUID();
  const startMs = performance.now();
  let statusForLog: number | "unknown" = "unknown";

  try {
    assertSameOrigin(request);

    const token = parseCookies(request.headers.get("cookie"))[SESSION_COOKIE_NAME];
    if (token) {
      await deleteSessionByToken(token);
    }

    logger.info({ event: "auth.logout", requestId }, "logout");

    const response = wantsHtml(request)
      ? NextResponse.redirect(new URL("/login", request.url), { status: 303 })
      : NextResponse.json({ ok: true }, { status: 200 });

    response.headers.append(
      "Set-Cookie",
      serializeCookie(SESSION_COOKIE_NAME, "", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        expires: new Date(0),
        path: "/",
      }),
    );

    statusForLog = response.status;
    return response;
  } catch (error) {
    const { status, body } = toErrorResponse(error);
    statusForLog = status;
    logError("logout failed", error, { requestId });
    return NextResponse.json(body, { status });
  } finally {
    logger.info(
      {
        event: "http",
        requestId,
        method: request.method,
        path: new URL(request.url).pathname,
        status: statusForLog,
        latencyMs: Math.round(performance.now() - startMs),
      },
      "request",
    );
  }
}

