import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { can, getRole } from "@/lib/access";
import { forbidden, jsonError, notFound, unauthorized } from "@/lib/http";
import { validateContent, validateTitle } from "@/lib/validation";

export const dynamic = "force-dynamic";

type Ctx = { params: { id: string } };

async function loadDoc(id: string) {
  return prisma.document.findUnique({
    where: { id },
    include: {
      owner: { select: { id: true, name: true, email: true } },
      shares: { include: { user: { select: { id: true, name: true, email: true } } } },
    },
  });
}

export async function GET(_req: Request, { params }: Ctx) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();

  const doc = await loadDoc(params.id);
  const role = doc ? getRole(doc, user.id) : null;
  if (!doc || !can(role, "read")) return notFound();

  return NextResponse.json({
    id: doc.id,
    title: doc.title,
    content: doc.content,
    updatedAt: doc.updatedAt,
    owner: doc.owner,
    role,
    // Only the owner needs to see the full share list.
    shares: role === "owner" ? doc.shares.map((s) => ({ ...s.user, role: s.role })) : [],
  });
}

export async function PATCH(req: Request, { params }: Ctx) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();

  const doc = await loadDoc(params.id);
  const role = doc ? getRole(doc, user.id) : null;
  if (!doc || !can(role, "read")) return notFound();
  if (!can(role, "edit")) return forbidden("You have view-only access to this document.");

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") return jsonError(400, "Invalid request body.");

  const data: { title?: string; content?: Prisma.InputJsonValue } = {};
  if (body.title !== undefined) {
    const t = validateTitle(body.title);
    if (!t.ok) return jsonError(400, t.error);
    data.title = t.value;
  }
  if (body.content !== undefined) {
    const c = validateContent(body.content);
    if (!c.ok) return jsonError(400, c.error);
    data.content = body.content as Prisma.InputJsonValue;
  }
  if (Object.keys(data).length === 0) return jsonError(400, "Nothing to update.");

  const updated = await prisma.document.update({
    where: { id: doc.id },
    data,
    select: { id: true, title: true, updatedAt: true },
  });
  return NextResponse.json(updated);
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();

  const doc = await loadDoc(params.id);
  const role = doc ? getRole(doc, user.id) : null;
  if (!doc || !can(role, "read")) return notFound();
  if (!can(role, "delete")) return forbidden("Only the owner can delete this document.");

  await prisma.document.delete({ where: { id: doc.id } });
  return NextResponse.json({ ok: true });
}
