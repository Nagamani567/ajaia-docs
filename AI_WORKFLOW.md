# AI workflow note

> ✏️ **Fill in the bracketed parts with what really happened.** Reviewers care about honest, specific examples.

## Tools used

- **Claude** (chat with code execution) — scoping the brief, proposing architecture, generating the first version of the code and docs.
- [Add any others you used, e.g. GitHub Copilot in Codespaces, ChatGPT for debugging.]

## Where AI materially sped things up

- Turning the open-ended brief into a scoped plan with explicit cuts (mocked auth, no real-time) in minutes.
- Generating boilerplate: Prisma schema, API route handlers, Tiptap toolbar, CSS.
- Writing unit tests for the permission rules and importer.
- First drafts of README / architecture docs, which I then edited.

## What I changed or rejected

- **Rejected SQLite / file storage** — Vercel's filesystem doesn't persist, so I used Postgres on Neon (free).
- **Rejected real-time collaboration (Yjs)** — too costly for the timebox; documented last-write-wins instead.
- **Rejected real authentication** — mocked sign-in keeps the focus on sharing logic, which the brief allows.
- [Add a real example: something AI generated that didn't work or that you changed — e.g. a build error you fixed, a UI detail you adjusted, wording you rewrote.]
- [Add one more if you have it.]

## How I verified correctness

- **Tests:** `npm test` — access rules, importer and validation (all passing: [N] tests).
- **Manual end-to-end check on the live URL**, as each demo user:
  - Alice creates, formats, renames a doc, refreshes → content and formatting persist.
  - Alice shares with Bob (edit) and Carol (view).
  - Bob sees it under *Shared with me* and edits it; Carol sees it read-only; a non-shared user gets "not found".
  - Upload of a `.md` and a `.docx` file → headings/lists preserved; a `.png` is rejected with a clear message.
- **Code review:** I read every generated file before committing and checked that each API route calls the shared permission check.
- **UX:** [What you noticed while clicking through and changed, if anything.]
