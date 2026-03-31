# Microblogging Web App (Twitter-like) — Requirements (PRD)

Date: 2026-01-13

## 1. Objective
Build a simple, performant microblogging web application where users can create accounts, post short text updates, view a global chronological feed, like posts, and reply to posts (one level deep). The product intentionally does **not** support private messaging, reposting/retweeting, or follower graphs.

## 2. In Scope (Features)

### 2.1 User Accounts & Authentication
**Requirements**
- Users can sign up and create an account.
- Users can log in to their user profile.
- Users can log out.
- Authenticated sessions should persist across refresh.

**Minimum user fields**
- username (unique)
- display name
- email (unique)
- password (stored securely as a hash; never store plaintext)

**Acceptance criteria**
- Signing up with an existing username/email fails with a clear error.
- Logging in with wrong credentials fails.
- Logged-in users can perform write actions (post/like/reply); logged-out users cannot.

### 2.2 User Profiles
**Requirements**
- Each user has a public profile page.
- A user’s profile page shows the user’s basic profile info and their posts.

**Profile page content**
- display name and username
- join date/time
- list of the user’s posts (reverse chronological)

**Acceptance criteria**
- Visiting a user profile by username works for any existing user.
- User profile shows only that user’s posts.

### 2.3 Posts (Short Text Updates)
**Requirements**
- Authenticated users can create top-level posts.
- Posts are short text updates with a fixed maximum length.

**Constraints / validation**
- Enforce max length on client and server.
- Reject empty/whitespace-only posts.

**Acceptance criteria**
- A valid post appears immediately in the global feed.
- Attempting to exceed the max length fails with a clear error.

### 2.4 Global Chronological Feed (All Users)
**Requirements**
- The app provides a global feed showing posts from all users.
- The feed is ordered chronologically (newest first).

**Feed item content**
- author (username/display name)
- timestamp
- post content
- like count and “liked by me” state (when authenticated)
- replies (one level deep) or a way to view them

**Acceptance criteria**
- Sorting is correct and stable by creation timestamp.
- Feed is global only (no per-user feed derived from follows).

### 2.5 Likes
**Requirements**
- Authenticated users can like a post.
- Authenticated users can unlike a post.
- One like per user per post (idempotent behavior).

**Acceptance criteria**
- Like count is correct.
- Double-like does not create duplicates.
- Unauthenticated users cannot like/unlike.

### 2.6 Replies (One Level Deep)
**Requirements**
- Authenticated users can reply to a top-level post.
- Replies are one level deep: users cannot reply to a reply.

**Acceptance criteria**
- Reply appears under its parent post.
- Server rejects a reply-to-reply attempt.

## 3. Out of Scope (Explicit Constraints)
The following must **not** be implemented:
- Private messaging / DMs
- Retweets / reposts / sharing
- Follower graph or following-based feeds
- “Who to follow” or any social graph recommendations

## 4. Non-Functional Requirements

### 4.1 Performance
- Global feed must be paginated (prefer cursor-based pagination).
- Avoid N+1 database access patterns.
- Add DB indexes needed for feed/profile/replies/likes queries.

### 4.2 Security
- Passwords must be hashed using a modern password hashing algorithm.
- Sessions must use secure cookie settings (httpOnly; secure in prod; sameSite).
- Validate and sanitize user input server-side.
- Apply basic rate limiting on auth and write endpoints.

### 4.3 Reliability & Observability
- Add structured logging for key events and errors.
- Provide a way to export logs in both JSON and Markdown formats.

### 4.4 Quality
- Include automated tests.
- Ensure deterministic data integrity via DB constraints where applicable.

## 5. Logging Requirements (Deliverable)

### 5.1 Events to Log (Minimum)
- auth.signup
- auth.login
- auth.logout
- profile.view
- post.create
- post.like
- post.unlike
- post.reply
- error (with route, status, correlation/request id)

### 5.2 Log Formats
- Machine-readable log export: JSON file.
- Human-readable log export: Markdown file.

### 5.3 Export Artifacts
The repository must include:
- A raw structured log file format (e.g., JSONL) written during app execution.
- A script/command that exports:
  - logs/export.json
  - logs/export.md

## 6. Testing Requirements (Deliverable)

### 6.1 Test Types
- Unit tests for validation and core business rules:
  - max post length enforcement
  - like uniqueness/idempotency
  - reply depth rule (one level deep)
- Integration tests for API endpoints:
  - signup/login/logout
  - create post
  - like/unlike
  - reply
  - fetch global feed
  - fetch profile posts
- Optional (nice-to-have only if time permits): end-to-end smoke test flow.

### 6.2 Test Reporting
- Provide test output that can be run locally and in CI.
- Prefer an additional export step to produce a JSON + Markdown summary under logs/.

## 7. Data Model (Minimum)
A relational schema is recommended.

### 7.1 Entities
- User
- Post
- Like

### 7.2 Core Constraints
- username unique
- email unique
- (userId, postId) unique in Like
- reply must reference a top-level post (enforced at service layer and/or DB where possible)

## 8. Deliverables (What will be submitted)
- Full source code repository for the microblogging app.
- Automated tests and instructions to run them.
- Logging implemented + log export script.
- Exported logs as:
  - JSON
  - Markdown

## 9. GitHub Submission Requirement
The instructions request publishing as a separate GitHub repository and submitting the repo link.

Note: Code generation here can produce a complete local repo. Publishing to your GitHub account requires you to run the git commands locally with your credentials (or otherwise provide authenticated access in your environment). A submission checklist will be included in the repo docs.

## 10. Open Decisions (Confirm During Implementation)
- Max post length (recommend 280 characters).
- Database choice for development (SQLite vs Postgres).
- Whether posts are editable or immutable (recommend immutable for MVP).
