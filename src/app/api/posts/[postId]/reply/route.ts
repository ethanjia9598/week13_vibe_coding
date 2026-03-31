import { NextResponse } from "next/server";

import { toErrorResponse } from "@/server/errors";
import { assertSameOrigin, getClientIp, parseRequestBody, wantsHtml } from "@/server/http";
import { logger, logError } from "@/server/logger";
import { assertRateLimit } from "@/server/rate-limit";
import { safeRedirectPath } from "@/server/redirect";
import { createReply } from "@/server/services/posts";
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
    assertRateLimit(`post:reply:${getClientIp(request)}`, { limit: 240, windowMs: 60_000 });

    const viewer = requireViewer(
      await getViewerFromCookieHeader(request.headers.get("cookie")),
    );
    const { postId } = await context.params;
    const body = await parseRequestBody(request);

    const replyId = await createReply({
      authorId: viewer.id,
      parentPostId: postId,
      content: String(body.content ?? ""),
    });

    logger.info(
      { event: "post.reply", requestId, userId: viewer.id, postId, replyId },
      "reply created",
    );

    const redirectTarget = safeRedirectPath(request, body.redirect, `/post/${postId}`);
    const response = wantsHtml(request)
      ? NextResponse.redirect(new URL(redirectTarget, request.url), { status: 303 })
      : NextResponse.json({ replyId }, { status: 201 });

    statusForLog = response.status;
    return response;
  } catch (error) {
    const { status, body } = toErrorResponse(error);
    statusForLog = status;
    logError("reply failed", error, { requestId });

    if (wantsHtml(request)) {
      const { postId } = await context.params;
      const url = new URL(`/post/${postId}`, request.url);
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
