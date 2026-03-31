# Microblog (Twitter-like)

Microblogging web app with:
- User signup/login/logout (session cookies)
- Public profiles (`/u/:username`)
- Post short updates (length-limited)
- Global chronological feed (all users)
- Like/unlike posts
- Reply to posts (one level deep)

Constraints (not implemented):
- No DMs
- No retweets/reposts
- No follower graph (global feed only)

## Tech
- Next.js + TypeScript + Tailwind
- Prisma + SQLite (local file DB)
- Vitest tests
- Pino JSONL logs + export to JSON/Markdown

## Local setup
```bash
npm install
cp .env.example .env
npm run dev
```
Open `http://localhost:3000`.

### Demo data
On `npm run dev`, the dev database is automatically migrated and seeded.

Some seeded posts include images (served from `public/seed-images`).

Demo login (requested credential):
- Username: `example@outlook.com`
- Password: `qazwsx123`

All seeded accounts use the same demo password (`qazwsx123`). You can re-run the seed anytime:
```bash
npm run db:seed:dev
```

## Docs (semester + requirements)
- Merged semester guidelines + problems (verbatim): `docs/semester_guidelines_and_problems.md`
- App requirements (PRD-style): `docs/requirements.md`
- Week 13 report template (comparison write-up): `docs/app_coding_comparison_report.md`

If you have the original semester folders available next to this repo, you can regenerate the merged doc:
```bash
npm run docs:merge
```

If the semester workspace is somewhere else, point the script at it:
```bash
SEMESTER_SOURCES_ROOT="/absolute/path/to/846-workspace" npm run docs:merge
# or
npm run docs:merge -- --sourcesRoot "/absolute/path/to/846-workspace"
```

## Tests
```bash
npm test
```

CI-style test run + JSON report:
```bash
npm run test:ci
```

## Logs (JSON + Markdown export)
1) Run a test run (generates JSONL + Vitest JSON report):
```bash
npm run test:ci
```

2) Export logs:
```bash
npm run logs:export
```

Outputs:
- `logs/export.json`
- `logs/export.md`

Raw JSONL logs:
- `artifacts/logs/app.jsonl` (during app usage)
- `artifacts/logs/test.jsonl` (during tests)
