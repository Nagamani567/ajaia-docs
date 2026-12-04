// Seeds three demo users and one shared document so reviewers can test sharing immediately.
// Safe to run more than once.
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const users = [
  { email: "alice@ajaia.test", name: "Alice (owner demo)" },
  { email: "bob@ajaia.test", name: "Bob (editor demo)" },
  { email: "carol@ajaia.test", name: "Carol (viewer demo)" },
];

async function main() {
  const created = {};
  for (const u of users) {
    created[u.email] = await prisma.user.upsert({
      where: { email: u.email },
      update: { name: u.name },
      create: u,
    });
  }

  const alice = created["alice@ajaia.test"];
  const existing = await prisma.document.findFirst({ where: { ownerId: alice.id } });
  if (!existing) {
    await prisma.document.create({
      data: {
        title: "Welcome to Ajaia Docs",
        ownerId: alice.id,
        content: {
          type: "doc",
          content: [
            { type: "heading", attrs: { level: 1 }, content: [{ type: "text", text: "Welcome to Ajaia Docs" }] },
            {
              type: "paragraph",
              content: [
                { type: "text", text: "This doc is owned by Alice, shared with Bob as " },
                { type: "text", marks: [{ type: "bold" }], text: "editor" },
                { type: "text", text: " and Carol as " },
                { type: "text", marks: [{ type: "italic" }], text: "viewer" },
                { type: "text", text: "." },
              ],
            },
            {
              type: "bulletList",
              content: [
                { type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "Switch users in the top-right corner" }] }] },
                { type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "Edits save automatically" }] }] },
              ],
            },
          ],
        },
        shares: {
          create: [
            { userId: created["bob@ajaia.test"].id, role: "editor" },
            { userId: created["carol@ajaia.test"].id, role: "viewer" },
          ],
        },
      },
    });
  }
  console.log("Seed complete:", Object.keys(created).join(", "));
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
