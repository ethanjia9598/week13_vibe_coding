import { NextResponse } from "next/server";

import { toErrorResponse } from "@/server/errors";
import { assertSameOrigin, getClientIp, parseRequestBody, wantsHtml } from "@/server/http";
import { logger, logError } from "@/server/logger";
import { assertRateLimit } from "@/server/rate-limit";
import { safeRedirectPath } from "@/server/redirect";
import { unlikePost } from "@/server/services/posts";
import { getViewerFromCookieHeader, requireViewer } from "@/server/viewer";

export async function POST(
  request: Request,
  context: { params: Promise<{ postId: string }> },
) {
  const requestId = crypto.randomUUID();
  const startMs = performance.now();
  let statusForLog: number | "unknown" = "unknown";

  try {
    assertSameOrigin(request);
    assertRateLimit(`post:unlike:${getClientIp(request)}`, { limit: 600, windowMs: 60_000 });

    const viewer = requireViewer(
      await getViewerFromCookieHeader(request.headers.get("cookie")),
    );
    const { postId } = await context.params;
    const body = await parseRequestBody(request);

    await unlikePost({ userId: viewer.id, postId });

    logger.info({ event: "post.unlike", requestId, userId: viewer.id, postId }, "unliked");

    const redirectTarget = safeRedirectPath(request, body.redirect, "/");
    const response = wantsHtml(request)
      ? NextResponse.redirect(new URL(redirectTarget, request.url), { status: 303 })
      : NextResponse.json({ ok: true }, { status: 200 });

    statusForLog = response.status;
    return response;
  } catch (error) {
    const { status, body } = toErrorResponse(error);
    statusForLog = status;
    logError("unlike failed", error, { requestId });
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
