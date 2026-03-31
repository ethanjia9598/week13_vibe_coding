import { NextResponse } from "next/server";

import { toErrorResponse } from "@/server/errors";
import { logger, logError } from "@/server/logger";
import { getViewerFromCookieHeader } from "@/server/viewer";

export async function GET(request: Request) {
  const requestId = crypto.randomUUID();
  const startMs = performance.now();
  let statusForLog: number | "unknown" = "unknown";

  try {
    const viewer = await getViewerFromCookieHeader(request.headers.get("cookie"));
    const response = NextResponse.json({ viewer }, { status: 200 });
    statusForLog = response.status;
    return response;
  } catch (error) {
    const { status, body } = toErrorResponse(error);
    statusForLog = status;
    logError("me failed", error, { requestId });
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

