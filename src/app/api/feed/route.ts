import { NextResponse } from "next/server";

import { toErrorResponse } from "@/server/errors";
import { DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE } from "@/server/env";
import { logger, logError } from "@/server/logger";
import { parseLimit } from "@/server/pagination";
import { getFeed } from "@/server/services/posts";
import { getViewerFromCookieHeader } from "@/server/viewer";

export async function GET(request: Request) {
  const requestId = crypto.randomUUID();
  const startMs = performance.now();
  let statusForLog: number | "unknown" = "unknown";

  try {
    const { searchParams } = new URL(request.url);
    const viewer = await getViewerFromCookieHeader(request.headers.get("cookie"));
    const limit = parseLimit(searchParams.get("limit"), {
      def: DEFAULT_PAGE_SIZE,
      max: MAX_PAGE_SIZE,
    });

    const data = await getFeed({
      viewerUserId: viewer?.id,
      limit,
      cursor: searchParams.get("cursor"),
    });

    const response = NextResponse.json(data, { status: 200 });
    statusForLog = response.status;
    return response;
  } catch (error) {
    const { status, body } = toErrorResponse(error);
    statusForLog = status;
    logError("feed failed", error, { requestId });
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

