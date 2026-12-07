import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import * as schema from "@/db/schema";

/** In-process Postgres with the real migrations applied. One per test file. */
export async function createTestDb() {
  const db = drizzle({ client: new PGlite(), schema });
  await migrate(db, { migrationsFolder: "drizzle" });
  return db;
}

export async function insertUser(db: Awaited<ReturnType<typeof createTestDb>>, id: string) {
  await db.insert(schema.user).values({ id, name: id, email: `${id}@example.test` });
}
