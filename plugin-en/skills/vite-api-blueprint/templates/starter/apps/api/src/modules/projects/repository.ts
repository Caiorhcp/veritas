import type { ProjectInput } from "@acme/shared";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db/client";
import { projects } from "@/db/schema";

// Every query is scoped by owner: a wrong id from another user behaves exactly like a missing row.
const owned = (ownerId: string, id: string) =>
  and(eq(projects.id, id), eq(projects.ownerId, ownerId));

// shortcut: first 100 rows; add cursor pagination on id (uuidv7 is time-ordered) when a user can exceed it.
export const listByOwner = (ownerId: string) =>
  db
    .select()
    .from(projects)
    .where(eq(projects.ownerId, ownerId))
    .orderBy(desc(projects.id))
    .limit(100);

export async function findOwned(ownerId: string, id: string) {
  const rows = await db.select().from(projects).where(owned(ownerId, id)).limit(1);
  return rows.at(0);
}

export async function insert(ownerId: string, input: ProjectInput) {
  const rows = await db
    .insert(projects)
    .values({ ownerId, ...input })
    .returning();
  return rows.at(0);
}

export async function updateOwned(ownerId: string, id: string, input: Partial<ProjectInput>) {
  const rows = await db
    .update(projects)
    .set({ ...input, updatedAt: new Date() })
    .where(owned(ownerId, id))
    .returning();
  return rows.at(0);
}

export async function deleteOwned(ownerId: string, id: string) {
  const rows = await db.delete(projects).where(owned(ownerId, id)).returning({ id: projects.id });
  return rows.length > 0;
}
