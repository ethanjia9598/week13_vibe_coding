# App Coding Comparison Report
**CS 846: LLMs for Software Engineering (Winter 2026)**

- **Student Name:**
- **Student ID:**
- **Date Submitted:**
- **AI Tools Used in This Report:** *(e.g., GitHub Copilot for drafting, Claude for grammar check)*

---

## 1. App Description

> *The instructor-provided app specification goes here. Briefly summarize what the app does so the report is self-contained.*

**Instructor spec (copy/paste-friendly)**
- Build a Microblogging web application (Twitter-like)
- Features:
  - Create a user profile
  - Post short text updates (limited length)
  - View a chronological feed of posts from all users
  - Like posts
  - Reply to posts (one level deep)
  - Login to user profile
  - View a user’s profile and their posts
- Constraints:
  - No private messaging
  - No retweets / reposts
  - No follower graph (global feed only)
- Deliverables:
  - Requirements derived from the description above
  - High-quality, performant code
  - Tests and logs
  - Export logs as both JSON and markdown files

**This repo’s Week 13 app summary (edit as needed)**
- Next.js (React) app with session-cookie auth, global feed, profiles, likes, and one-level replies.
- Requirements doc: `docs/requirements.md`

---

## 2. Guidelines Applied and Not Applied

### 2.1 Guidelines Applied

> *For each guideline you applied in your Week 13 app, fill in one row of the table below.*

| Guideline | Source (Week / Paper / Blog) | Where / How You Applied It | Observed Effect |
|-----------|------------------------------|----------------------------|-----------------|
| *(example: avoid logging PII; log only safe identifiers)* | *(example: Week 12 logging guidelines)* | *(example: structured logs in API routes; no passwords/content logged)* | *(example: logs usable for debugging without privacy risk)* |
| | | | |
| | | | |
| | | | |

### 2.2 Guidelines Not Applied (and Why)

> *List any 3 guidelines from the course that you did explicitly chose not apply, and briefly explain why they were not relevant or did not fit.*

| Guideline | Source (Week / Paper / Blog) | Reason Not Applied |
|-----------|------------------------------|--------------------|
| | | |
| | | |
| | | |

---

## 3. Evaluation Criteria

> *Define the criteria you will use to compare the two apps. You choose these yourself. Aim for 4-6 criteria. For each one, explain what it means and why you picked it.*

| # | Criterion | Description | Why It Matters |
|---|-----------|-------------|----------------|
| 1 | Feature completeness | Whether all required features are implemented as specified | Ensures spec compliance |
| 2 | Correctness / edge cases | Validation, reply depth enforcement, like idempotency | Prevents subtle bugs in core flows |
| 3 | Performance | Pagination approach, query patterns, response times | Global feed must remain fast as data grows |
| 4 | Security & privacy | Password hashing, session cookies, PII-safe logs | Prevents common auth/logging mistakes |
| 5 | Observability | Structured logs + export artifacts | Makes debugging and grading easier |
| 6 | Test quality | Unit/integration coverage and reliability | Improves confidence and maintainability |

---

## 4. Comparison of the Two Apps

> *Score or rate each app on each criterion. Use whatever scale makes sense (e.g., 1-5, Low/Medium/High, pass/fail). Add a brief justification for each rating.*

| Criterion | Week 2 App | Week 13 App | Justification |
|-----------|-----------|------------|---------------|
| Feature completeness | | | |
| Correctness / edge cases | | | |
| Performance | | | |
| Security & privacy | | | |
| Observability | | | |
| Test quality | | | |

---

## 5. What Worked

> *What guidelines or practices clearly improved your Week 13 app compared to Week 2? Be specific. Point to concrete examples in your code or AI interactions.*

---

## 6. What Did Not Work

> *What guidelines did not help, or even made things harder? Were there situations where following a guideline produced worse results? Be honest.*

---

## 7. Reflection

> *Looking back across both apps: How has your mental model of working with AI changed? What would you do differently if you built the app a third time?*

---

## 8. AI Use Acknowledgement

> *Per the course AI use policy, list every AI tool you used while building the two apps and writing this report. For each one, describe how you used it.*

| Tool | Where Used | How Used |
|------|-----------|----------|
| GitHub Copilot | Week 2 app, Week 13 app | Code completion, inline suggestions |
| | | |

---

## Evidence Pointers (for filling the report)

Use these references to quickly justify rows in Sections 2–4.

### Requirements
- `docs/requirements.md`

### App implementation (features)
- Global feed UI: `src/app/page.tsx`
- Feed query/pagination: `src/server/services/posts.ts` (`getFeed`)
- Profile page: `src/app/u/[username]/page.tsx`
- Profile update endpoint: `src/app/api/users/me/route.ts`
- Post detail + replies: `src/app/post/[postId]/page.tsx`
- Reply depth enforcement: `src/server/services/posts.ts` (`createReply`)
- Like idempotency: `src/server/services/posts.ts` (`likePost` uses upsert)
- Auth (signup/login/logout): `src/app/api/auth/*` and `src/server/services/auth.ts`

### Tests
- Integration tests covering core flows: `tests/api.test.ts`
- Commands:
  - `npm test`
  - `npm run test:ci`

### Logging + export artifacts
- Structured logger: `src/server/logger.ts`
- Export script: `scripts/export-logs.ts`
- Export outputs:
  - `logs/export.json`
  - `logs/export.md`

### Merged semester guidelines + problems (for citations)
- Full merged doc: `docs/semester_guidelines_and_problems.md`

---

## References

> *List any papers, blog posts, or other sources cited in this report. Use the same citation style as the course guidelines markdown.*

- [1]
- [2]
