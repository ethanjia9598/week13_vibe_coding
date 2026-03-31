import { AppError } from "./errors";

export type TimeIdCursor = { createdAt: Date; id: string };

export function encodeCursor(cursor: TimeIdCursor): string {
  const raw = JSON.stringify({ createdAt: cursor.createdAt.toISOString(), id: cursor.id });
  return Buffer.from(raw, "utf8").toString("base64url");
}

export function decodeCursor(raw: string | null | undefined): TimeIdCursor | null {
  if (!raw) return null;
  try {
    const decoded = Buffer.from(raw, "base64url").toString("utf8");
    const parsed = JSON.parse(decoded) as { createdAt?: string; id?: string };
    if (!parsed.createdAt || !parsed.id) return null;
    const createdAt = new Date(parsed.createdAt);
    if (Number.isNaN(createdAt.getTime())) return null;
    return { createdAt, id: parsed.id };
  } catch {
    return null;
  }
}

export function parseLimit(raw: string | null | undefined, options: { def: number; max: number }) {
  if (!raw) return options.def;
  const n = Number.parseInt(raw, 10);
  if (!Number.isFinite(n) || n <= 0) return options.def;
  return Math.min(n, options.max);
}

export function requireValidCursor(raw: string | null | undefined): TimeIdCursor {
  const cursor = decodeCursor(raw);
  if (!cursor) throw new AppError("VALIDATION_ERROR", "Invalid cursor", { status: 400 });
  return cursor;
}

