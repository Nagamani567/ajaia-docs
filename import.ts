// Converts an uploaded file into editor JSON.
// Pipeline: file -> HTML -> Tiptap JSON (one path for every file type).
import { marked } from "marked";
import { generateJSON } from "@tiptap/html";
import { editorExtensions } from "./extensions";

export const SUPPORTED_EXTENSIONS = [".txt", ".md", ".docx"] as const;
export const MAX_UPLOAD_BYTES = 2 * 1024 * 1024; // 2 MB

export class ImportError extends Error {}

export function getExtension(filename: string): string {
  const dot = filename.lastIndexOf(".");
  return dot === -1 ? "" : filename.slice(dot).toLowerCase();
}

export function titleFromFilename(filename: string): string {
  const ext = getExtension(filename);
  const base = ext ? filename.slice(0, -ext.length) : filename;
  return base.trim().slice(0, 200) || "Imported document";
}

function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** Plain text: each blank-line-separated block becomes a paragraph. */
export function textToHtml(text: string): string {
  return text
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => `<p>${escapeHtml(block).replace(/\n/g, "<br>")}</p>`)
    .join("");
}

export async function fileToHtml(filename: string, data: Buffer): Promise<string> {
  const ext = getExtension(filename);
  if (ext === ".txt") return textToHtml(data.toString("utf8"));
  if (ext === ".md") return marked.parse(data.toString("utf8"), { async: false }) as string;
  if (ext === ".docx") {
    const mammoth = await import("mammoth");
    const result = await mammoth.convertToHtml({ buffer: data });
    return result.value;
  }
  throw new ImportError(`Unsupported file type. Please upload ${SUPPORTED_EXTENSIONS.join(", ")}.`);
}

export function htmlToDoc(html: string) {
  const doc = generateJSON(html || "<p></p>", editorExtensions);
  // An empty file still needs one paragraph so the editor has somewhere to type.
  if (!doc.content || doc.content.length === 0) doc.content = [{ type: "paragraph" }];
  return doc;
}

export async function importFile(filename: string, data: Buffer) {
  if (data.length === 0) throw new ImportError("The file is empty.");
  if (data.length > MAX_UPLOAD_BYTES) throw new ImportError("File is too large (max 2 MB).");
  const html = await fileToHtml(filename, data);
  return { title: titleFromFilename(filename), content: htmlToDoc(html) };
}
