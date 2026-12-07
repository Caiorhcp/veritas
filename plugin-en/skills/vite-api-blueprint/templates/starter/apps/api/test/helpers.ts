import { app } from "@/app";

export const ORIGIN = "http://localhost:5173";

type Init = { method?: string; body?: unknown; cookie?: string; headers?: Record<string, string> };

// A fresh client IP per call keeps the auth rate limiter out of unrelated tests.
export function call(path: string, init: Init = {}) {
  return app.request(path, {
    method: init.method ?? "GET",
    headers: {
      origin: ORIGIN,
      "content-type": "application/json",
      "x-forwarded-for": crypto.randomUUID(),
      ...(init.cookie ? { cookie: init.cookie } : {}),
      ...init.headers,
    },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
  });
}

export async function signUp(email = `${crypto.randomUUID()}@example.com`) {
  const res = await call("/auth/sign-up", {
    method: "POST",
    body: { email, password: "correct-horse-battery" },
  });
  const cookie = res.headers.get("set-cookie")?.split(";")[0] ?? "";
  return { res, cookie, email };
}
