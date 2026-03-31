import { NextResponse } from "next/server";

import { toErrorResponse } from "@/server/errors";
import { assertSameOrigin, parseRequestBody, wantsHtml } from "@/server/http";
import { logger, logError } from "@/server/logger";
import { updateMyProfile } from "@/server/services/users";
import { getViewerFromCookieHeader, requireViewer } from "@/server/viewer";

async function handle(request: Request) {
  const requestId = crypto.randomUUID();
  const startMs = performance.now();
  let statusForLog: number | "unknown" = "unknown";

  try {
    assertSameOrigin(request);

    const viewer = requireViewer(
      await getViewerFromCookieHeader(request.headers.get("cookie")),
    );
    const body = await parseRequestBody(request);

    const updated = await updateMyProfile(viewer.id, {
      displayName: String(body.displayName ?? ""),
      bio: body.bio != null ? String(body.bio) : undefined,
    });

    logger.info({ event: "profile.update", requestId, userId: viewer.id }, "profile updated");

    const response = wantsHtml(request)
      ? NextResponse.redirect(new URL("/settings/profile", request.url), { status: 303 })
      : NextResponse.json({ user: updated }, { status: 200 });

    statusForLog = response.status;
    return response;
  } catch (error) {
    const { status, body } = toErrorResponse(error);
    statusForLog = status;
    logError("profile update failed", error, { requestId });

    if (wantsHtml(request)) {
      const url = new URL("/settings/profile", request.url);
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

export async function POST(request: Request) {
  return handle(request);
}

export async function PATCH(request: Request) {
  return handle(request);
}
