import { describe, expect, it } from "vitest";
import { ImportError, importFile, textToHtml, titleFromFilename } from "@/lib/import";

const nodeTypes = (doc: { content?: { type?: string }[] }) => (doc.content ?? []).map((n) => n.type);

describe("importFile", () => {
  it("turns Markdown headings, lists and emphasis into editor nodes", async () => {
    const md = "# Plan\n\nSome **bold** text.\n\n- one\n- two\n\n1. first\n2. second\n";
    const { title, content } = await importFile("Project Plan.md", Buffer.from(md));

    expect(title).toBe("Project Plan");
    expect(nodeTypes(content)).toEqual(["heading", "paragraph", "bulletList", "orderedList"]);
    expect(content.content?.[0].attrs?.level).toBe(1);
    expect(JSON.stringify(content)).toContain('"type":"bold"');
  });

  it("turns plain text paragraphs into paragraphs and escapes HTML", async () => {
    const { content } = await importFile("notes.txt", Buffer.from("Hello <b>world</b>\n\nSecond paragraph"));
    expect(nodeTypes(content)).toEqual(["paragraph", "paragraph"]);
    // The <b> tag must stay literal text, not become bold formatting.
    expect(JSON.stringify(content)).toContain("<b>world</b>");
    expect(JSON.stringify(content)).not.toContain('"type":"bold"');
  });

  it("rejects unsupported file types with a clear message", async () => {
    await expect(importFile("image.png", Buffer.from("x"))).rejects.toThrow(ImportError);
    await expect(importFile("image.png", Buffer.from("x"))).rejects.toThrow(/\.txt, \.md, \.docx/);
  });

  it("rejects empty and oversized files", async () => {
    await expect(importFile("empty.txt", Buffer.alloc(0))).rejects.toThrow(/empty/);
    await expect(importFile("big.txt", Buffer.alloc(3 * 1024 * 1024, "a"))).rejects.toThrow(/too large/);
  });
});

describe("helpers", () => {
  it("derives a title from the file name", () => {
    expect(titleFromFilename("Q3 Report.docx")).toBe("Q3 Report");
    expect(titleFromFilename(".md")).toBe("Imported document");
  });

  it("keeps single line breaks inside a paragraph", () => {
    expect(textToHtml("a\nb")).toBe("<p>a<br>b</p>");
  });
});
