import type { User } from "@acme/shared";
import type { Context } from "hono";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import { createMiddleware } from "hono/factory";
import { env } from "@/env";
import { unauthorized } from "@/lib/errors";
import { userForToken } from "./service";

export type AuthEnv = { Variables: { user: User } };

// "__Host-" em produção: Secure, Path=/, sem Domain, então nenhum subdomínio consegue sobrescrevê-lo.
const prefix = env.NODE_ENV === "production" ? "host" : undefined;
const COOKIE = "sid";

export const readSessionToken = (c: Context) => getCookie(c, COOKIE, prefix);

export function setSessionCookie(c: Context, token: string, expiresAt: Date) {
  setCookie(c, COOKIE, token, {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "Lax",
    path: "/",
    expires: expiresAt,
    prefix,
  });
}

export const clearSessionCookie = (c: Context) =>
  deleteCookie(c, COOKIE, { path: "/", secure: env.NODE_ENV === "production", prefix });

export const requireUser = createMiddleware<AuthEnv>(async (c, next) => {
  const token = readSessionToken(c);
  const user = token ? await userForToken(token) : undefined;
  if (!user) throw unauthorized();
  c.set("user", user);
  await next();
});
