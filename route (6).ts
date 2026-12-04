import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { can, getRole, isShareRole } from "@/lib/access";
import { forbidden, jsonError, notFound, unauthorized } from "@/lib/http";
import { isEmail } from "@/lib/validation";

export const dynamic = "force-dynamic";

// Share a document with another user by email (owner only).
// Sharing with someone who already has access updates their role.
export async function POST(req: Request, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();

  const doc = await prisma.document.findUnique({ where: { id: params.id }, include: { shares: true } });
  const role = doc ? getRole(doc, user.id) : null;
  if (!doc || !can(role, "read")) return notFound();
  if (!can(role, "share")) return forbidden("Only the owner can share this document.");

  const body = await req.json().catch(() => null);
  const email = body?.email;
  const shareRole = body?.role ?? "editor";
  if (!isEmail(email)) return jsonError(400, "Enter a valid email address.");
  if (!isShareRole(shareRole)) return jsonError(400, "Role must be 'editor' or 'viewer'.");

  const target = await prisma.user.findUnique({ where: { email: email.trim().toLowerCase() } });
  if (!target) return jsonError(404, `No user with email ${email}. Try one of the demo accounts.`);
  if (target.id === doc.ownerId) return jsonError(400, "You already own this document.");

  const share = await prisma.documentShare.upsert({
    where: { documentId_userId: { documentId: doc.id, userId: target.id } },
    update: { role: shareRole },
    create: { documentId: doc.id, userId: target.id, role: shareRole },
  });
  return NextResponse.json(
    { id: target.id, name: target.name, email: target.email, role: share.role },
    { status: 201 },
  );
}
