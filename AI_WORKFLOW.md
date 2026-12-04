# AI workflow note

## Tools used
- **Claude (chat assistant)** — scoping the brief, choosing the stack, generating the code, tests and first drafts of the docs, and guiding setup/deployment step by step.
- **GitHub Codespaces** (browser dev environment), **Neon** (Postgres), **Vercel** (hosting).

## Where AI materially sped up the work
- Turned an open-ended brief into a scoped plan with explicit cuts (mocked sign-in, no real-time editing) in minutes.
- Generated the full Next.js + Prisma + Tiptap codebase, the permission helper and 20 unit tests.
- Drafted README / architecture docs, which I reviewed and edited.

## What I changed or rejected
- **Rejected SQLite / file storage:** Vercel's filesystem doesn't persist, so I used Postgres on Neon (free tier).
- **Rejected real-time collaboration and real auth:** too costly for the timebox; documented last-write-wins and mocked sign-in instead.
- **Fixed a broken upload:** uploading through GitHub's web UI flattened every folder, so files with the same name (`page.tsx`, `route.ts`) overwrote each other and the first build failed. I re-uploaded the project as a zip and restored the folder structure with a terminal command in Codespaces.
- **Adjusted the database connection string:** removed `channel_binding=require` as a compatibility precaution (SSL stays on) and used the direct, non-pooled URL.
- **Skipped tool-suggested shortcuts:** Neon offered to wire credentials through an AI agent; I pasted them into `.env` / Vercel myself so secrets never went into a chat or the repo (`.env` is git-ignored).
- **Used the production domain, not the per-deploy URL,** so reviewers can open the app without a Vercel login.

## How I verified correctness
- **Automated tests:** `npm test` — 3 test files, **20 tests passing** (access rules, file import, validation).
- **Manual end-to-end checks, locally and on the live URL (incognito):**
  - Alice edits and formats a document, renames it, refreshes → content and formatting persist.
  - Share dialog shows Bob (can edit) and Carol (can view); sharing with an unknown email shows a clear error.
  - Bob sees the doc under *Shared with me* and can edit; Carol sees it read-only.
  - Uploading `docs/sample-import.md` creates a new document with headings and lists preserved.
- **Code review:** read the generated files, especially `lib/access.ts` and the API routes, to confirm every route uses the shared permission check.
