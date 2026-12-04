import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { jsonError, unauthorized } from "@/lib/http";
import { ImportError, MAX_UPLOAD_BYTES, importFile } from "@/lib/import";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

// Upload a .txt, .md or .docx file and turn it into a new editable document.
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();

  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!file || typeof file === "string") return jsonError(400, "Please choose a file to upload.");
  if (file.size > MAX_UPLOAD_BYTES) return jsonError(413, "File is too large (max 2 MB).");

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const { title, content } = await importFile(file.name, buffer);
    const doc = await prisma.document.create({
      data: { title, content: content as Prisma.InputJsonValue, ownerId: user.id },
      select: { id: true },
    });
    return NextResponse.json(doc, { status: 201 });
  } catch (err) {
    if (err instanceof ImportError) return jsonError(400, err.message);
    console.error("Import failed", err);
    return jsonError(500, "We couldn't read that file. Is it a valid .txt, .md or .docx?");
  }
}
