import { NextResponse } from "next/server";

import { serializeCookie } from "@/server/cookies";
import { toErrorResponse } from "@/server/errors";
import { SESSION_COOKIE_NAME } from "@/server/env";
import { assertSameOrigin, getClientIp, parseRequestBody, wantsHtml } from "@/server/http";
import { logger, logError } from "@/server/logger";
import { assertRateLimit } from "@/server/rate-limit";
import { createSession, verifyLogin } from "@/server/services/auth";

export async function POST(request: Request) {
  const requestId = crypto.randomUUID();
  const startMs = performance.now();
  let statusForLog: number | "unknown" = "unknown";

  try {
    assertSameOrigin(request);
    assertRateLimit(`login:${getClientIp(request)}`, { limit: 20, windowMs: 60_000 });

    const body = await parseRequestBody(request);
    const user = await verifyLogin({
      username: String(body.username ?? ""),
      password: String(body.password ?? ""),
    });

    const session = await createSession(user.id);

    logger.info(
      {
        event: "auth.login",
        requestId,
        username: user.username,
      },
      "login",
    );

    const response = wantsHtml(request)
      ? NextResponse.redirect(new URL("/", request.url), { status: 303 })
      : NextResponse.json({ user }, { status: 200 });

    response.headers.append(
      "Set-Cookie",
      serializeCookie(SESSION_COOKIE_NAME, session.token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        expires: session.expiresAt,
        path: "/",
      }),
    );

    statusForLog = response.status;
    return response;
  } catch (error) {
    const { status, body } = toErrorResponse(error);
    statusForLog = status;
    logError("login failed", error, { requestId });

    if (wantsHtml(request)) {
      const url = new URL("/login", request.url);
      url.searchParams.set("error", body.error.message);
      return NextResponse.redirect(url, { status: 303 });
    }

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

