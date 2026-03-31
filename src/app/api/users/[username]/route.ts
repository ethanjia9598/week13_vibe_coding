import { NextResponse } from "next/server";

import { toErrorResponse } from "@/server/errors";
import { logger, logError } from "@/server/logger";
import { getUserProfileByUsername } from "@/server/services/users";

export async function GET(
  request: Request,
  context: { params: Promise<{ username: string }> },
) {
  const requestId = crypto.randomUUID();
  const startMs = performance.now();
  let statusForLog: number | "unknown" = "unknown";

  try {
    const { username: usernameParam } = await context.params;
    const username = decodeURIComponent(usernameParam);
    const user = await getUserProfileByUsername(username);
    if (!user) {
      const response = NextResponse.json(
        { error: { code: "NOT_FOUND", message: "User not found" } },
        { status: 404 },
      );
      statusForLog = response.status;
      return response;
    }

    const response = NextResponse.json({ user }, { status: 200 });
    statusForLog = response.status;
    return response;
  } catch (error) {
    const { status, body } = toErrorResponse(error);
    statusForLog = status;
    logError("user fetch failed", error, { requestId });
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

