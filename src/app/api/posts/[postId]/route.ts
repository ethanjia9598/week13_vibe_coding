import { NextResponse } from "next/server";

import { toErrorResponse } from "@/server/errors";
import { logger, logError } from "@/server/logger";
import { getPostDetail } from "@/server/services/posts";
import { getViewerFromCookieHeader } from "@/server/viewer";

export async function GET(
  request: Request,
  context: { params: Promise<{ postId: string }> },
) {
  const requestId = crypto.randomUUID();
  const startMs = performance.now();
  let statusForLog: number | "unknown" = "unknown";

  try {
    const { postId } = await context.params;
    const viewer = await getViewerFromCookieHeader(request.headers.get("cookie"));
    const data = await getPostDetail({ postId, viewerUserId: viewer?.id });

    const response = NextResponse.json(data, { status: 200 });
    statusForLog = response.status;
    return response;
  } catch (error) {
    const { status, body } = toErrorResponse(error);
    statusForLog = status;
    logError("post detail failed", error, { requestId });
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

