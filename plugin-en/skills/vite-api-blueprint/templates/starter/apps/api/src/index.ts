import { app } from "@/app";
import { sql } from "@/db/client";
import { env } from "@/env";
import { log } from "@/lib/logger";

const server = Bun.serve({ port: env.PORT, fetch: app.fetch });
log("info", "api listening", { port: server.port });

// Let in-flight requests finish before the container stops.
process.on("SIGTERM", async () => {
  await server.stop();
  await sql.end();
  process.exit(0);
});
