import { describe, expect, it } from "vitest";
import { can, getRole, isShareRole } from "@/lib/access";

// The sharing model is the riskiest logic in the app: a bug here leaks documents.
const doc = {
  ownerId: "alice",
  shares: [
    { userId: "bob", role: "editor" },
    { userId: "carol", role: "viewer" },
  ],
};

describe("getRole", () => {
  it("identifies the owner", () => {
    expect(getRole(doc, "alice")).toBe("owner");
  });

  it("returns the shared role for users the doc was shared with", () => {
    expect(getRole(doc, "bob")).toBe("editor");
    expect(getRole(doc, "carol")).toBe("viewer");
  });

  it("gives no access to strangers or signed-out users", () => {
    expect(getRole(doc, "mallory")).toBeNull();
    expect(getRole(doc, null)).toBeNull();
    expect(getRole(doc, "")).toBeNull();
  });

  it("treats an unknown stored role as editor, never as owner", () => {
    expect(getRole({ ownerId: "alice", shares: [{ userId: "dan", role: "weird" }] }, "dan")).toBe("editor");
  });
});

describe("can", () => {
  it("lets the owner do everything", () => {
    for (const action of ["read", "edit", "share", "delete"] as const) {
      expect(can("owner", action)).toBe(true);
    }
  });

  it("lets editors read and edit but not share or delete", () => {
    expect(can("editor", "read")).toBe(true);
    expect(can("editor", "edit")).toBe(true);
    expect(can("editor", "share")).toBe(false);
    expect(can("editor", "delete")).toBe(false);
  });

  it("makes viewers read-only", () => {
    expect(can("viewer", "read")).toBe(true);
    expect(can("viewer", "edit")).toBe(false);
  });

  it("denies everything when there is no role", () => {
    expect(can(null, "read")).toBe(false);
  });
});

describe("isShareRole", () => {
  it("only accepts editor and viewer (owner cannot be granted by sharing)", () => {
    expect(isShareRole("editor")).toBe(true);
    expect(isShareRole("viewer")).toBe(true);
    expect(isShareRole("owner")).toBe(false);
    expect(isShareRole(undefined)).toBe(false);
  });
});
