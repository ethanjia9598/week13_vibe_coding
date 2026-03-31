# Microblogging Web App (Twitter-like) — Requirements

Date: 2026-03-31

## 1. Objective
Build a simple, fast microblogging web application where users can create accounts and public profiles, post short text updates, view a global chronological feed, like posts, and reply to posts (one level deep).

## 2. In Scope (Features)

### 2.1 Accounts & Authentication
- Users can sign up with `username` and `password`.
- Users can log in and log out.
- Authenticated sessions persist across refresh using secure cookies.

**Acceptance criteria**
- Signing up with an existing username fails with a clear error.
- Logging in with incorrect credentials fails.
- Logged-in users can post/like/reply and edit their own profile.
- Logged-out users can view feed/profile pages but cannot perform write actions.

### 2.2 User Profiles
- Each user has a public profile page (`/u/:username`).
- Profile page shows display name, username, join date, bio (optional), and that user’s top-level posts.
- Logged-in users can update their own profile (display name + bio).

**Acceptance criteria**
- Visiting `/u/:username` works for any existing user.
- Profile page shows only that user’s posts.
- Users cannot edit other users’ profiles.

### 2.3 Posts (Short Text Updates)
- Authenticated users can create top-level posts.
- Posts are plain text and length-limited.

**Validation**
- Reject empty or whitespace-only posts.
- Enforce maximum length on both client and server.

**Acceptance criteria**
- A valid post appears in the global feed (newest first).
- Exceeding max length fails with a clear error.

### 2.4 Global Chronological Feed (All Users)
- The app provides a global feed of top-level posts from all users.
- Feed is ordered newest-first.
- Feed is paginated using cursor-based pagination.

**Acceptance criteria**
- Ordering is stable by `(createdAt, id)`.
- Feed is global only (no follower-based filtering).

### 2.5 Likes
- Authenticated users can like and unlike posts.
- One like per user per post (idempotent).

**Acceptance criteria**
- Like counts are correct.
- Double-like does not create duplicates.

### 2.6 Replies (One Level Deep)
- Authenticated users can reply to top-level posts.
- Replies to replies are rejected.

**Acceptance criteria**
- Reply appears under its parent post.
- Server rejects reply-to-reply attempts.

## 3. Explicit Constraints (Out of Scope)
- No private messaging / DMs
- No retweets / reposts / quote posts
- No follower graph; no per-user “home feed” derived from follows

## 4. Non-Functional Requirements

### 4.1 Performance
- Cursor-based pagination for feed and profile.
- Avoid N+1 query patterns.
- Add DB indexes for common access patterns (feed, profile posts, replies, likes).

### 4.2 Security
- Passwords are stored only as hashes (never plaintext).
- Session cookies are `HttpOnly`; `Secure` in production; `SameSite=Lax`.
- Server-side validation for all write endpoints.
- Basic rate limiting for auth and write endpoints.

### 4.3 Observability
- Structured logs for key events:
  - `auth.signup`, `auth.login`, `auth.logout`
  - `profile.view`, `profile.update`
  - `post.create`, `post.like`, `post.unlike`, `post.reply`, `post.view`
  - `http` (method, path, status, latency)
  - `error`
- Logs must be exportable to:
  - `logs/export.json`
  - `logs/export.md`

**Privacy constraint**
- Never log passwords.
- Prefer logging identifiers (userId/postId) and lengths over raw user content.

## 5. Testing Requirements
- Unit tests for core validation and business rules (post max length, reply depth, like idempotency).
- Integration tests for API flows (signup/login/logout, post, like/unlike, reply, feed/profile fetch).

## 6. Deliverables
- Source code under `gpt_version/`.
- Merged semester doc: `gpt_version/docs/semester_guidelines_and_problems.md`.
- Tests runnable via `npm test`.
- Logs export via `npm run logs:export`, producing JSON + Markdown exports.
