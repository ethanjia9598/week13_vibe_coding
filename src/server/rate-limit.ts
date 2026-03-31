import { AppError } from "./errors";

type Bucket = { count: number; resetAtMs: number };

const buckets = new Map<string, Bucket>();

export function assertRateLimit(
  key: string,
  options: { limit: number; windowMs: number },
) {
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || bucket.resetAtMs <= now) {
    buckets.set(key, { count: 1, resetAtMs: now + options.windowMs });
    return;
  }

  bucket.count += 1;
  if (bucket.count > options.limit) {
    throw new AppError("RATE_LIMITED", "Too many requests", { status: 429 });
  }
}

