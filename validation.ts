export const MAX_TITLE_LENGTH = 200;
export const MAX_CONTENT_BYTES = 1_000_000; // ~1 MB of editor JSON

export const EMPTY_DOC = { type: "doc", content: [{ type: "paragraph" }] };

/** Returns a cleaned title, or an error message. */
export function validateTitle(input: unknown): { ok: true; value: string } | { ok: false; error: string } {
  if (typeof input !== "string") return { ok: false, error: "Title must be text." };
  const value = input.trim();
  if (value.length === 0) return { ok: false, error: "Title cannot be empty." };
  if (value.length > MAX_TITLE_LENGTH) return { ok: false, error: `Title must be ${MAX_TITLE_LENGTH} characters or fewer.` };
  return { ok: true, value };
}

/** Checks that content looks like a Tiptap document and is not too large. */
export function validateContent(input: unknown): { ok: true } | { ok: false; error: string } {
  if (!input || typeof input !== "object" || (input as { type?: unknown }).type !== "doc") {
    return { ok: false, error: "Content must be an editor document." };
  }
  if (JSON.stringify(input).length > MAX_CONTENT_BYTES) {
    return { ok: false, error: "Document is too large to save (limit ~1 MB)." };
  }
  return { ok: true };
}

export function isEmail(value: unknown): value is string {
  return typeof value === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}
