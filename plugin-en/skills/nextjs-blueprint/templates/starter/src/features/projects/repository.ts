import { and, desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { project } from "@/db/schema";

// Data access only: no validation, no auth, no Next.js imports.
// Every query is scoped by ownerId, so a wrong id can never leak another user's row.

export function listByOwner(ownerId: string) {
  return db.select().from(project).where(eq(project.ownerId, ownerId)).orderBy(desc(project.createdAt));
}

export async function findOwned(ownerId: string, id: string) {
  const [row] = await db
    .select()
    .from(project)
    .where(and(eq(project.id, id), eq(project.ownerId, ownerId)));
  return row ?? null;
}

export async function insert(ownerId: string, data: { name: string; description: string | null }) {
  const [row] = await db.insert(project).values({ ownerId, ...data }).returning();
  return row;
}

export async function updateOwned(ownerId: string, id: string, data: { name: string; description: string | null }) {
  const [row] = await db
    .update(project)
    .set(data)
    .where(and(eq(project.id, id), eq(project.ownerId, ownerId)))
    .returning();
  return row ?? null;
}

export async function deleteOwned(ownerId: string, id: string) {
  const rows = await db
    .delete(project)
    .where(and(eq(project.id, id), eq(project.ownerId, ownerId)))
    .returning({ id: project.id });
  return rows.length > 0;
}
