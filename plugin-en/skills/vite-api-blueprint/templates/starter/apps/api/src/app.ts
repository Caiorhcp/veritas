import type { ApiErrorBody, ErrorCode } from "@acme/shared";
import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { cors } from "hono/cors";
import { csrf } from "hono/csrf";
import { HTTPException } from "hono/http-exception";
import { type RequestIdVariables, requestId } from "hono/request-id";
import { secureHeaders } from "hono/secure-headers";
import { sql } from "@/db/client";
import { env } from "@/env";
import { AppError } from "@/lib/errors";
import { log } from "@/lib/logger";
import { openApiDocument } from "@/lib/openapi";
import { authRoutes } from "@/modules/auth/routes";
import { projectRoutes } from "@/modules/projects/routes";

const codeFor = (status: number): ErrorCode =>
  status === 401
    ? "UNAUTHORIZED"
    : status === 403
      ? "FORBIDDEN"
      : status === 404
        ? "NOT_FOUND"
        : "VALIDATION";

export const app = new Hono<{ Variables: RequestIdVariables }>()
  .use(requestId())
  .use(async (c, next) => {
    const start = performance.now();
    await next();
    const ms = Math.round(performance.now() - start);
    log("info", "request", {
      requestId: c.get("requestId"),
      method: c.req.method,
      path: c.req.path,
      status: c.res.status,
      ms,
    });
  })
  .use(secureHeaders())
  .use(cors({ origin: env.WEB_ORIGIN, credentials: true }))
  .use(csrf({ origin: env.WEB_ORIGIN }))
  .use(bodyLimit({ maxSize: 1024 * 1024 }))
  .get("/health", async (c) => {
    await sql`select 1`;
    return c.json({ status: "ok" });
  })
  .get("/openapi.json", (c) => c.json(openApiDocument))
  .route("/auth", authRoutes)
  .route("/projects", projectRoutes);

app.notFound((c) =>
  c.json({ error: { code: "NOT_FOUND", message: "Route not found" } } satisfies ApiErrorBody, 404),
);

app.onError((err, c) => {
  const requestId = c.get("requestId");
  if (err instanceof AppError) {
    const body: ApiErrorBody = {
      error: { code: err.code, message: err.message, requestId, details: err.details },
    };
    return c.json(body, err.status);
  }
  if (err instanceof HTTPException) {
    const body: ApiErrorBody = {
      error: { code: codeFor(err.status), message: err.message, requestId },
    };
    return c.json(body, err.status);
  }
  log("error", "unhandled error", { requestId, error: err.stack ?? String(err) });
  const body: ApiErrorBody = {
    error: { code: "INTERNAL", message: "Something went wrong", requestId },
  };
  return c.json(body, 500);
});
