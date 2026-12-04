# Ajaia Docs — lightweight collaborative document editor

A small full-stack document editor inspired by Google Docs: create, edit and format documents, import files, and share them with other users.

**Live app:** https://ajaia-docs-phi-ivory.vercel.app

## Demo accounts (no password; mocked sign-in)

Use the **"Signed in as"** dropdown in the top-right corner to switch users.

| User | Email | What to try |
|---|---|---|
| Alice | `alice@ajaia.test` | Owns "Welcome to Ajaia Docs"; open it and click **Share** |
| Bob | `bob@ajaia.test` | Sees Alice's doc under **Shared with me** and can edit it |
| Carol | `carol@ajaia.test` | Sees Alice's doc as **view only** |

## Features

- **Documents:** create, rename (click the title), edit, delete (owner only), autosave with a "Saving… / All changes saved" indicator, reopen later.
- **Rich text:** bold, italic, underline, headings H1–H3, bulleted and numbered lists, undo/redo. Keyboard shortcuts work (Ctrl/Cmd+B, I, U).
- **File upload:** upload a **.txt, .md or .docx** file (max 2 MB) and it becomes a new editable document. Formatting from Markdown/Word (headings, lists, bold/italic) is kept. Other file types are rejected with a clear message.
- **Sharing:** the owner shares by email with **Can edit** or **Can view** access, and can remove access. The dashboard separates **My documents** and **Shared with me**.
- **Persistence:** Postgres. Document content is stored as editor JSON, so formatting is preserved exactly.

## Tech stack

Next.js 14 (App Router, TypeScript) · Tiptap editor · Prisma ORM · Postgres (Neon free tier) · Vitest · deployed on Vercel.

## Run locally

Requirements: Node.js 18+ and a free Postgres database (e.g. [Neon](https://neon.tech)).

```bash
npm install
cp .env.example .env        # then paste your DATABASE_URL into .env
npm run db:push             # creates the tables
npm run seed                # adds the 3 demo users + a shared demo document
npm run dev                 # open http://localhost:3000
```

Run the tests:

```bash
npm test
```

## Deploy (Vercel)

1. Push this repo to GitHub.
2. In Vercel: **Add New → Project →** import the repo.
3. Add the environment variable `DATABASE_URL` (same Neon string), then **Deploy**.
4. The tables and seed data already exist in Neon from the local steps above.

## Project structure

```
app/                 pages (dashboard, document editor) and API routes (app/api/*)
components/          Editor + toolbar, ShareDialog, UserSwitcher
lib/access.ts        all permission rules (owner / editor / viewer)
lib/import.ts        file → HTML → editor JSON conversion
lib/validation.ts    input validation
prisma/              database schema and seed script
tests/               Vitest unit tests
```

## Known limitations

- Sign-in is mocked (a cookie holding the chosen user id). It is **not** secure and is only meant to demo sharing.
- No real-time co-editing: if two people edit the same document at the same time, the last save wins.
- Uploads create a new document; they are not stored as attachments.

See `ARCHITECTURE.md` for the reasoning behind these choices and `AI_WORKFLOW.md` for how AI tools were used.
