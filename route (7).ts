import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { can, getRole } from "@/lib/access";
import { forbidden, notFound, unauthorized } from "@/lib/http";

export const dynamic = "force-dynamic";

// Revoke a user's access (owner only).
export async function DELETE(_req: Request, { params }: { params: { id: string; userId: string } }) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();

  const doc = await prisma.document.findUnique({ where: { id: params.id }, include: { shares: true } });
  const role = doc ? getRole(doc, user.id) : null;
  if (!doc || !can(role, "read")) return notFound();
  if (!can(role, "share")) return forbidden("Only the owner can change sharing.");

  await prisma.documentShare.deleteMany({ where: { documentId: doc.id, userId: params.userId } });
  return NextResponse.json({ ok: true });
}
