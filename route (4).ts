import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { jsonError, unauthorized } from "@/lib/http";
import { EMPTY_DOC, validateTitle } from "@/lib/validation";

export const dynamic = "force-dynamic";

// Dashboard list: documents I own, and documents shared with me.
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return unauthorized();

  const [owned, sharedRows] = await Promise.all([
    prisma.document.findMany({
      where: { ownerId: user.id },
      select: { id: true, title: true, updatedAt: true, _count: { select: { shares: true } } },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.documentShare.findMany({
      where: { userId: user.id },
      select: {
        role: true,
        document: {
          select: { id: true, title: true, updatedAt: true, owner: { select: { name: true, email: true } } },
        },
      },
      orderBy: { document: { updatedAt: "desc" } },
    }),
  ]);

  return NextResponse.json({
    owned: owned.map((d) => ({ id: d.id, title: d.title, updatedAt: d.updatedAt, shareCount: d._count.shares })),
    shared: sharedRows.map((s) => ({ ...s.document, role: s.role })),
  });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();

  const body = await req.json().catch(() => ({}));
  let title = "Untitled document";
  if (body?.title !== undefined) {
    const result = validateTitle(body.title);
    if (!result.ok) return jsonError(400, result.error);
    title = result.value;
  }

  const doc = await prisma.document.create({
    data: { title, content: EMPTY_DOC, ownerId: user.id },
    select: { id: true },
  });
  return NextResponse.json(doc, { status: 201 });
}
