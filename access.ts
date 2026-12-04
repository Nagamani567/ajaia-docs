// All permission rules live here, as pure functions, so they can be unit-tested
// and every API route makes the same decision.

export type Role = "owner" | "editor" | "viewer";
export type Action = "read" | "edit" | "share" | "delete";

export interface DocForAccess {
  ownerId: string;
  shares: { userId: string; role: string }[];
}

export function getRole(doc: DocForAccess, userId: string | null | undefined): Role | null {
  if (!userId) return null;
  if (doc.ownerId === userId) return "owner";
  const share = doc.shares.find((s) => s.userId === userId);
  if (!share) return null;
  return share.role === "viewer" ? "viewer" : "editor";
}

const allowed: Record<Role, Action[]> = {
  owner: ["read", "edit", "share", "delete"],
  editor: ["read", "edit"],
  viewer: ["read"],
};

export function can(role: Role | null, action: Action): boolean {
  return role !== null && allowed[role].includes(action);
}

export const SHARE_ROLES = ["editor", "viewer"] as const;
export type ShareRole = (typeof SHARE_ROLES)[number];

export function isShareRole(value: unknown): value is ShareRole {
  return typeof value === "string" && (SHARE_ROLES as readonly string[]).includes(value);
}
