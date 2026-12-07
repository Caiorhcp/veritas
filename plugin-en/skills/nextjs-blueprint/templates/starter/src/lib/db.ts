import { drizzle } from "drizzle-orm/node-postgres";
import { env } from "@/env";
import * as schema from "@/db/schema";

// One pool per server process. The pool connects lazily, on the first query.
export const db = drizzle({ connection: env.DATABASE_URL, schema });

export type Db = typeof db;
