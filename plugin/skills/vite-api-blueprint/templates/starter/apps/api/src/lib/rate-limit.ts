import type { Context } from "hono";
import { createMiddleware } from "hono/factory";
import { AppError } from "./errors";

// A API fica atrás de exatamente um proxy (load balancer ou CDN) que acrescenta o IP do cliente.
// Mude o índice se o número de saltos for outro; nunca confie na entrada mais à esquerda.
export const clientIp = (c: Context) =>
  c.req.header("x-forwarded-for")?.split(",").at(-1)?.trim() ?? "direct";

// atalho: os contadores vivem neste processo; com mais de uma instância da API, leve-os para Redis ou Postgres.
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
