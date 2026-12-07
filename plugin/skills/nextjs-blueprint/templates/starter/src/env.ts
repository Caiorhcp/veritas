import { z } from "zod";

// Server-only configuration, validated once at startup. Client code reads
// nothing from here: anything the browser needs is a NEXT_PUBLIC_ variable.
const schema = z.object({
  DATABASE_URL: z.url(),
  BETTER_AUTH_SECRET: z.string().min(32),
  BETTER_AUTH_URL: z.url(),
  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace"]).default("info"),
});

export type Env = z.infer<typeof schema>;

// shortcut: SKIP_ENV_VALIDATION=1 lets `next build` run in an image that has no
// secrets yet (Docker build stage); the running server always validates.
export const env: Env =
  process.env.SKIP_ENV_VALIDATION === "1"
    ? (process.env as unknown as Env)
    : schema.parse(process.env);
