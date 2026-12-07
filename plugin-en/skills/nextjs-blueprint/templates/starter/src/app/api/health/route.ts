import { sql } from "drizzle-orm";
import { connection } from "next/server";
import { db } from "@/lib/db";
import { logger } from "@/lib/logger";

// Liveness + database check for the load balancer or uptime monitor.
// connection() keeps this GET handler out of the build-time prerender;
// without it, Cache Components would freeze the first answer.
export async function GET() {
  await connection();
  try {
    await db.execute(sql`select 1`);
    return Response.json({ status: "ok" });
  } catch (err) {
    logger.error({ err }, "health check failed");
    return Response.json({ status: "error" }, { status: 503 });
  }
}
