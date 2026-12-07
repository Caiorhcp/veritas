import { afterAll, beforeAll, beforeEach } from "bun:test";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { db, sql } from "@/db/client";

beforeAll(async () => {
  await migrate(db, { migrationsFolder: "drizzle" });
});

beforeEach(async () => {
  await sql`truncate users cascade`;
});

afterAll(async () => {
  await sql.end();
});
