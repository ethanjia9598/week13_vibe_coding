export const SESSION_COOKIE_NAME =
  process.env.SESSION_COOKIE_NAME?.trim() || "mb_session";

export const POST_MAX_LENGTH = (() => {
  const raw = process.env.POST_MAX_LENGTH?.trim();
  const parsed = raw ? Number.parseInt(raw, 10) : 280;
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 280;
})();

export const LOG_FILE = process.env.LOG_FILE?.trim() || "artifacts/logs/app.jsonl";

export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 50;

export const SESSION_TTL_DAYS = 30;

