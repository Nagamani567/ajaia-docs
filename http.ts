import { NextResponse } from "next/server";

export function jsonError(status: number, message: string) {
  return NextResponse.json({ error: message }, { status });
}

export const unauthorized = () => jsonError(401, "Please choose a user to sign in as.");
// We return 404 (not 403) for documents you cannot read, so we don't reveal they exist.
export const notFound = () => jsonError(404, "Document not found.");
export const forbidden = (msg = "You don't have permission to do that.") => jsonError(403, msg);
