export type AppErrorCode =
  | "VALIDATION_ERROR"
  | "AUTH_REQUIRED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "RATE_LIMITED"
  | "INTERNAL";

type ZodErrorLike = {
  issues?: Array<{ message?: string }>;
  flatten?: () => unknown;
};

export class AppError extends Error {
  readonly code: AppErrorCode;
  readonly status: number;
  readonly details?: unknown;

  constructor(
    code: AppErrorCode,
    message: string,
    options?: { status?: number; details?: unknown },
  ) {
    super(message);
    this.code = code;
    this.status = options?.status ?? 400;
    this.details = options?.details;
  }
}

export function isAppError(error: unknown): error is AppError {
  return error instanceof AppError;
}

export function toErrorResponse(error: unknown) {
  if (isAppError(error)) {
    return {
      status: error.status,
      body: {
        error: {
          code: error.code,
          message: error.message,
          details: error.details,
        },
      },
    };
  }

  const maybeZod = error as ZodErrorLike;
  if (
    error &&
    typeof error === "object" &&
    Array.isArray(maybeZod.issues) &&
    maybeZod.issues.length > 0
  ) {
    const firstMessage =
      typeof maybeZod.issues[0]?.message === "string"
        ? maybeZod.issues[0]!.message!
        : "Validation error";
    return {
      status: 400,
      body: {
        error: {
          code: "VALIDATION_ERROR" satisfies AppErrorCode,
          message: firstMessage,
          details: typeof maybeZod.flatten === "function" ? maybeZod.flatten() : maybeZod.issues,
        },
      },
    };
  }

  return {
    status: 500,
    body: {
      error: {
        code: "INTERNAL" satisfies AppErrorCode,
        message: "Internal server error",
      },
    },
  };
}
