# Microblogging Web App (Twitter-like) — Requirements & Build Plan

## 1) Overview
Build a simple microblogging web application where users can create profiles, log in, post short updates, like posts, and reply to posts (one level deep). The app has a **global chronological feed** (no follower graph), and public user profile pages.

**In-scope**
- Account creation + login/logout
- Create/update a user profile
- Create posts (short text, length-limited)
- Global chronological feed (all users)
- Like/unlike posts
- Reply to posts (exactly one level deep)
- View a user profile and their posts
- Tests + logs with export to JSON + Markdown

**Out-of-scope (constraints)**
- No private messaging
- No retweets/reposts/quote posts
- No follower/following graph (no “home” feed; only global feed)

## 2) Product Requirements (PRD)

### 2.1 Roles & permissions
- **Guest (logged out)**
  - Can view global feed and user profile pages
  - Can view individual post pages and their replies
  - Cannot create/like/reply or edit a profile
- **Authenticated user**
  - All guest abilities
  - Can create posts, like/unlike posts, reply (one level deep)
  - Can edit their own profile

### 2.2 Core user stories
1. As a new user, I can create an account and log in to my profile.
2. As a logged-in user, I can add/edit my profile information (display name, bio).
3. As a logged-in user, I can create a short text post (e.g., 280 characters max).
4. As any user, I can view a global feed of posts in reverse chronological order.
5. As a logged-in user, I can like/unlike any post and see like counts update.
6. As a logged-in user, I can reply to a post (one level deep) and view replies in context.
7. As any user, I can view a public profile page and see that user’s posts.

### 2.3 Functional requirements (detailed)

**Authentication**
- Users can sign up with a unique username and a password.
- Users can log in/out.
- Authentication uses secure sessions (HTTP-only cookies) and password hashing (Argon2id or bcrypt).
- Users can only edit their own profile.

**User profile**
- Profile fields (minimum): `username`, `displayName`, `bio`.
- Profile page shows profile fields and that user’s posts (paginated).

**Posts**
- Post content is plain text only (no Markdown rendering required).
- Post has a max length (recommendation: **280 characters**; configurable as a constant/env).
- Create post requires authentication.
- Posts are displayed in reverse chronological order (newest first).
- Feed is **global** and shows posts from all users (no filtering by followers).

**Replies (one level deep)**
- A reply must target a **top-level post** (a post that is not itself a reply).
- Replies to replies are **not allowed**.
- Post detail page shows:
  - The original post
  - Its replies (chronological or reverse chronological; pick one and keep consistent)
  - A reply form for authenticated users

**Likes**
- Authenticated users can like/unlike a post.
- A user can like a post at most once.
- Like counts are shown on feed, profile, and post detail pages.

**Pagination**
- Feed and profile pages use **cursor-based pagination** (avoid slow `OFFSET` scans).
- Default page size recommendation: 20 posts.

### 2.4 Non-functional requirements

**Performance**
- Avoid N+1 query patterns; fetch counts (likes/replies) in batched queries.
- Use database indexes that match feed/profile/reply lookups.
- Prefer server-side rendering for feed/profile pages (fast first paint).
- Keep client JS minimal; use progressive enhancement where possible.

**Security**
- Passwords are hashed (never logged).
- Session cookies are `HttpOnly`, `Secure` (in production), and `SameSite=Lax` (or stricter).
- Validate and sanitize inputs (length, required fields, username format).
- Protect write endpoints with CSRF defense (or same-site + double-submit token approach).
- Rate limit sensitive endpoints (login, post creation) to reduce abuse.

**Accessibility & UX**
- Keyboard-accessible buttons/forms
- Clear validation messages
- Relative timestamps (optional) with accessible `time` elements

**Reliability**
- Clear error handling with user-friendly messages
- Consistent API error shape for client rendering

## 3) Proposed tech stack (recommended)
This stack is chosen for high quality, maintainability, and good performance on modest hardware:

- **Web framework:** Next.js (App Router) + TypeScript (SSR for feed/profile)
- **Database:** SQLite (file DB) for local/dev/test; PostgreSQL is an easy swap for production
- **DB access:** Prisma ORM (migrations + typed queries)
- **Auth:** Custom session table + secure cookie (simple, controllable)
- **Styling/UI:** Tailwind CSS (or CSS Modules), minimal JS
- **Logging:** Pino (JSON structured logs) + export script to Markdown
- **Testing:** Vitest (unit/integration) + Playwright (E2E)

> Implementation note: this repo uses SQLite via Prisma for a self-contained setup (no Docker required). If you want Postgres, switch Prisma `provider` to `postgresql`, set `DATABASE_URL`, and run migrations.

## 4) Data model (database schema)

### 4.1 Tables
**users**
- `id` (uuid/serial)
- `username` (unique, indexed)
- `display_name`
- `bio`
- `password_hash`
- `created_at`, `updated_at`

**sessions**
- `id`
- `user_id` (FK -> users)
- `session_token` (unique, indexed; random)
- `expires_at`
- `created_at`

**posts**
- `id`
- `author_id` (FK -> users, indexed)
- `content` (varchar/text with max enforced at application layer)
- `reply_to_post_id` (nullable FK -> posts, indexed)
- `created_at`

**likes**
- `user_id` (FK -> users)
- `post_id` (FK -> posts)
- `created_at`
- Unique constraint: (`user_id`, `post_id`)

### 4.2 Indexing (minimum)
- `users(username)`
- `posts(created_at, id)`
- `posts(author_id, created_at, id)`
- `posts(reply_to_post_id, created_at, id)`
- `likes(post_id)`
- Unique: `likes(user_id, post_id)`
- `sessions(session_token)`

## 5) API / route design

### 5.1 Pages (UI)
- `GET /` — global feed (paginated)
- `GET /login` — login form
- `GET /signup` — signup form
- `POST /logout` — logout action
- `GET /u/:username` — user profile + posts (paginated)
- `GET /post/:postId` — post detail + replies + reply form
- `GET /settings/profile` — edit profile (auth required)

### 5.2 Server actions / endpoints (logical)
Auth
- `POST /api/auth/signup`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`

Users
- `GET /api/users/:username`
- `PATCH /api/users/me`

Posts
- `GET /api/feed?cursor=...&limit=...` (top-level posts only)
- `POST /api/posts` (create top-level post)
- `GET /api/posts/:id` (post + author + counts)
- `GET /api/posts/:id/replies?cursor=...&limit=...`
- `POST /api/posts/:id/replies` (create reply; must reject replying-to-reply)

Likes
- `POST /api/posts/:id/like`
- `DELETE /api/posts/:id/like`

### 5.3 API response conventions
- All API responses use JSON.
- Errors use a consistent shape, e.g.:
  - `{ "error": { "code": "VALIDATION_ERROR", "message": "...", "details": [...] } }`
- Pagination returns:
  - `items: [...]`
  - `nextCursor: string | null`

## 6) Validation rules

**username**
- Required; lowercase recommended
- Allowed: letters, numbers, underscore (e.g., `^[a-z0-9_]{3,20}$`)
- Must be unique

**password**
- Required; minimum length (e.g., 10)
- Never logged; never returned via API

**post content**
- Required; trimmed
- Max length: 280 (configurable)

**reply**
- `reply_to_post_id` must reference an existing post
- Parent post must be top-level (`reply_to_post_id IS NULL`)

## 7) Logging requirements (export JSON + Markdown)

### 7.1 What to log
Use **structured JSON logs** (one event per line) for:
- HTTP requests (method, path, status, latency, requestId)
- Auth events (signup/login/logout) — **never log passwords**
- Content events (post created, reply created, post liked/unliked)
- Errors (with stack traces in server logs; redact secrets)

### 7.2 Log outputs
Create an `artifacts/logs/` folder (generated by scripts) with:
- `artifacts/logs/app.jsonl` — JSON lines of server events
- `artifacts/logs/app.md` — human-readable Markdown summary (counts, errors, notable events)
- `artifacts/logs/test.jsonl` and `artifacts/logs/test.md` — test run results/logs (optional but recommended)

### 7.3 Export mechanism
Provide scripts:
- `npm run logs:export` — converts JSONL logs into Markdown (and/or aggregates)
- `npm run test:ci` — runs tests and writes logs to `artifacts/logs/`

## 8) Testing plan

### 8.1 Unit tests (fast)
- Validation: username, post length, reply-to-reply rejected
- Like toggle logic: unique like constraint, idempotency
- Pagination: cursor encoding/decoding, ordering stability

### 8.2 Integration tests (API/database)
- Signup -> login -> create post -> like -> reply -> fetch feed/profile/detail
- Authorization: cannot post/like/reply when logged out; cannot edit other profile
- Reply constraints: replying to a reply returns validation error

### 8.3 E2E tests (browser)
- Happy path: signup, create post, like, reply, view profile, logout/login
- Basic accessibility: forms usable via keyboard (smoke level)

## 9) Performance targets (practical)
- Feed page loads within ~1s on local dev DB with 1k posts (best-effort target)
- API handlers avoid per-item queries; batch counts and “likedByMe” checks
- Cursor pagination supports stable ordering by (`createdAt`, `id`)

## 10) Implementation plan (milestones)

1. **Project setup**
   - Scaffold Next.js + TypeScript + Tailwind
   - Add Prisma + PostgreSQL docker-compose
   - Add linting/formatting/test runners

2. **Auth & profile**
   - Signup/login/logout (session cookie + session table)
   - Profile view + edit

3. **Posting + feed**
   - Create top-level posts
   - Global feed with cursor pagination

4. **Likes**
   - Like/unlike with counts and “liked by me”
   - Ensure uniqueness and idempotency

5. **Replies (one level deep)**
   - Post detail page
   - Reply creation + reply listing + constraint enforcement

6. **Logging + export**
   - JSON structured logging
   - Log export scripts to JSON + Markdown artifacts

7. **Tests**
   - Unit + integration coverage for core flows
   - Playwright E2E smoke tests

8. **Polish**
   - Accessibility pass
   - Performance pass (indexes, query batching)
   - README + submission instructions

## 11) Deliverables checklist
- Working web app implementing all required features/constraints
- `README.md` with setup/run/deploy instructions
- Database schema + migrations
- Tests (unit/integration/e2e) and a CI-friendly command
- Logs export scripts and generated log artifacts (JSON + Markdown)
- GitHub repository link (separate repo)

## 12) GitHub submission steps (what you will do)
When ready to submit, create a new GitHub repository and push:

1. Ensure you are authenticated:
   - `gh auth status`
2. Create and push a new repo (example):
   - `gh repo create microblogging-webapp --public --source . --remote origin --push`
3. Copy the repo URL and submit it to Learn along with any required artifacts.

---

## Open questions to confirm before coding
1. Post length limit: OK to use **280** characters?
2. Should replies appear in the global feed, or only on the post detail page? (Recommendation: feed shows top-level posts only; replies shown on detail page.)
3. Profile fields: are `displayName` + `bio` enough, or do you want avatars?
