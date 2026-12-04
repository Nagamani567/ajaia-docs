// Mocked authentication: the current user id is kept in a cookie set by the
// "Signed in as" switcher. This is intentionally NOT secure auth (see ARCHITECTURE.md).
import { cookies } from "next/headers";
import { prisma } from "./db";

export const SESSION_COOKIE = "ajaia_uid";

export async function getCurrentUser() {
  const uid = cookies().get(SESSION_COOKIE)?.value;
  if (!uid) return null;
  return prisma.user.findUnique({ where: { id: uid } });
}
