import fs from "node:fs";
import path from "node:path";

import pino from "pino";

import { LOG_FILE } from "./env";

function ensureLogDirectory(logFile: string) {
  const dir = path.dirname(logFile);
  fs.mkdirSync(dir, { recursive: true });
}

const resolvedLogFile = path.resolve(process.cwd(), LOG_FILE);
ensureLogDirectory(resolvedLogFile);

export const logger = pino(
  {
    level: process.env.LOG_LEVEL?.trim() || "info",
    timestamp: pino.stdTimeFunctions.isoTime,
    base: undefined,
  },
  pino.destination({ dest: resolvedLogFile, sync: false }),
);

export function logError(
  message: string,
  error: unknown,
  fields: Record<string, unknown> = {},
) {
  if (error instanceof Error) {
    logger.error(
      {
        event: "error",
        ...fields,
        error: {
          name: error.name,
          message: error.message,
          stack: error.stack,
        },
      },
      message,
    );
    return;
  }

  logger.error({ event: "error", ...fields, error }, message);
}
