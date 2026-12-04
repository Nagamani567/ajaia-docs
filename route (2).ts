import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { SESSION_COOKIE } from "@/lib/session";
import { jsonError } from "@/lib/http";

export const dynamic = "force-dynamic";

// Mock sign-in: pick one of the seeded users.
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const userId = body?.userId;
  if (typeof userId !== "string") return jsonError(400, "userId is required.");

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return jsonError(404, "User not found.");

  const res = NextResponse.json({ user });
  res.cookies.set(SESSION_COOKIE, user.id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(SESSION_COOKIE);
  return res;
}
