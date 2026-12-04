# Submission — AI-Native Full Stack Developer Assignment

## Links

- **Live app:** https://ajaia-docs-phi-ivory.vercel.app
- **Walkthrough video:** see `VIDEO_URL.txt`
- **Source code:** this folder (also at https://github.com/Nagamani567/ajaia-docs)

## Test accounts

No passwords. Use the **"Signed in as"** dropdown (top right):
`alice@ajaia.test` (owner), `bob@ajaia.test` (editor on Alice's doc), `carol@ajaia.test` (viewer on Alice's doc).

## What's included

| Item | File |
|---|---|
| Source code | `app/`, `components/`, `lib/`, `prisma/`, `tests/` |
| Setup and run instructions | `README.md` |
| Architecture note | `ARCHITECTURE.md` |
| AI workflow note | `AI_WORKFLOW.md` |
| This file | `SUBMISSION.md` |
| Walkthrough video link | `VIDEO_URL.txt` |
| Screenshots | `docs/` |

## Status

**Working end to end:** create / rename / edit / delete documents; bold, italic, underline, H1–H3, bulleted and numbered lists; autosave and reopen; import .txt / .md / .docx as new documents; share by email with edit or view access, remove access; "My documents" vs "Shared with me"; persistence in Postgres; validation and error messages; unit tests.

**Incomplete / intentionally out of scope:** real authentication (sign-in is mocked), real-time co-editing (last write wins), comments, version history, export.

**Next 2–4 hours:** real auth, stale-save conflict detection, Markdown/PDF export, a Playwright end-to-end test of the sharing flow.
