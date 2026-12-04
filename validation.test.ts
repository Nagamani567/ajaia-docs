import { describe, expect, it } from "vitest";
import { isEmail, validateContent, validateTitle } from "@/lib/validation";

describe("validateTitle", () => {
  it("trims and accepts normal titles", () => {
    expect(validateTitle("  Roadmap  ")).toEqual({ ok: true, value: "Roadmap" });
  });

  it("rejects empty, non-string and overly long titles", () => {
    expect(validateTitle("   ").ok).toBe(false);
    expect(validateTitle(42).ok).toBe(false);
    expect(validateTitle("x".repeat(201)).ok).toBe(false);
  });
});

describe("validateContent", () => {
  it("accepts an editor document", () => {
    expect(validateContent({ type: "doc", content: [] }).ok).toBe(true);
  });

  it("rejects anything that is not an editor document", () => {
    expect(validateContent(null).ok).toBe(false);
    expect(validateContent("<p>html</p>").ok).toBe(false);
    expect(validateContent({ type: "paragraph" }).ok).toBe(false);
  });
});

describe("isEmail", () => {
  it("accepts emails and rejects junk", () => {
    expect(isEmail("bob@ajaia.test")).toBe(true);
    expect(isEmail("bob")).toBe(false);
    expect(isEmail(undefined)).toBe(false);
  });
});
