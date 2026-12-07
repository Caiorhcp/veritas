import type { Context } from "hono";
import { createMiddleware } from "hono/factory";
import { AppError } from "./errors";

// The API sits behind exactly one proxy (load balancer or CDN) that appends the client IP.
// Change the index if your hop count differs; never trust the left-most entry.
export const clientIp = (c: Context) =>
  c.req.header("x-forwarded-for")?.split(",").at(-1)?.trim() ?? "direct";

// shortcut: counters live in this process; with more than one API instance, move them to Redis or Postgres.
export function rateLimit(opts: { limit: number; windowMs: number; key?: (c: Context) => string }) {
  const hits = new Map<string, { count: number; resetAt: number }>();
  return createMiddleware(async (c, next) => {
    const now = Date.now();
    if (hits.size > 10_000) for (const [k, h] of hits) if (h.resetAt <= now) hits.delete(k);
    const key = (opts.key ?? clientIp)(c);
    const hit = hits.get(key);
    if (!hit || hit.resetAt <= now) {
      hits.set(key, { count: 1, resetAt: now + opts.windowMs });
    } else if (++hit.count > opts.limit) {
      c.header("Retry-After", String(Math.ceil((hit.resetAt - now) / 1000)));
      throw new AppError("RATE_LIMITED", 429, "Too many requests, try again later");
    }
    await next();
  });
}
