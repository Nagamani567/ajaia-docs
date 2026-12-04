# Architecture note

## Goal for the timebox

Ship one coherent, working slice — create → edit → import → share → reopen — deployed and testable, instead of many half-built Google Docs features.

## Shape of the system

```
Browser (Next.js React pages + Tiptap editor)
   │  fetch JSON
   ▼
Next.js API routes (app/api/*)  ──►  lib/access.ts (permission rules)
   │                                 lib/validation.ts, lib/import.ts
   ▼
Prisma ORM  ──►  Postgres (Neon)
```

One Next.js app serves both the UI and the API, so there is one repo, one deploy and one URL.

### Data model

- `User` — seeded demo users.
- `Document` — `title`, `content` (Tiptap JSON), `ownerId`, timestamps.
- `DocumentShare` — (`documentId`, `userId`) primary key plus `role` = `editor` | `viewer`.

## Key decisions and tradeoffs

| Decision | Alternatives | Why |
|---|---|---|
| **Tiptap** editor | Quill, Slate, contentEditable | Every required format comes from StarterKit + Underline; outputs structured JSON; actively maintained. |
| **Store content as editor JSON** | HTML, Markdown | Formatting round-trips exactly, and the server can validate the shape. HTML would need sanitizing on every load. |
| **Postgres on Neon** | SQLite, JSON file | Vercel's filesystem is not persistent, so SQLite/file storage would lose data. Neon has a free tier, so reviewers pay nothing. |
| **Mocked sign-in (user switcher)** | Real auth (NextAuth, Clerk) | The brief allows it. Real auth costs time but adds nothing to judging sharing; a switcher makes the sharing flow testable in seconds. |
| **Permissions in one pure function** (`lib/access.ts`) | Checks written inside each route | One place to reason about and unit-test. Every route calls `getRole` + `can`. |
| **404 for documents you can't read** | 403 | Doesn't reveal that a document exists to people without access. |
| **Upload = import into a new document** | Attachments | The most product-relevant behaviour for an editor, and reuses the editor rather than adding file storage. |
| **One conversion pipeline**: file → HTML → editor JSON | Per-format parsers | `marked` and `mammoth` both output HTML; Tiptap's `generateJSON` with the *same* extensions as the editor guarantees imported content only contains supported formatting. |
| **Debounced autosave (800 ms)** with a status indicator | Save button | Feels like Google Docs; saves never overlap; failed saves are kept and retried. |
| **Last-write-wins** | Real-time CRDT (Yjs) | Real-time co-editing is the most expensive and risky feature; it's deliberately out of scope. |

## What I prioritized

1. A solid editing loop (formatting, autosave, clear save state).
2. Correct access control — the riskiest logic, so it is isolated and tested.
3. Import that keeps structure (headings, lists, emphasis).
4. Validation and clear error messages on every API route.

## Deliberately deprioritized

- Real authentication and passwords.
- Real-time collaboration and presence indicators.
- Comments, suggestions, version history, export.
- Images, tables and other advanced formatting.

## Testing

`tests/` has unit tests for the access rules, the file importer (Markdown and text → correct editor nodes, rejection of bad files) and input validation. API routes are thin wrappers around these tested functions; end-to-end flows were checked by hand as each demo user.

## Next 2–4 hours

1. Real auth (NextAuth email magic link) replacing the switcher.
2. Version conflict detection (send `updatedAt`, reject stale saves) before attempting real-time sync.
3. Export to Markdown/PDF.
4. Playwright end-to-end test of the share flow.
