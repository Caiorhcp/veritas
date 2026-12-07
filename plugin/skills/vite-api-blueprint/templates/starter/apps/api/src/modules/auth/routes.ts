import { credentialsSchema } from "@acme/shared";
import { Hono } from "hono";
import { rateLimit } from "@/lib/rate-limit";
import { validate } from "@/lib/validate";
import * as service from "./service";
import {
  type AuthEnv,
  clearSessionCookie,
  readSessionToken,
  requireUser,
  setSessionCookie,
} from "./session";

const authLimit = rateLimit({ limit: 10, windowMs: 60_000 });

export const authRoutes = new Hono<AuthEnv>()
  .post("/sign-up", authLimit, validate("json", credentialsSchema), async (c) => {
    const { user, token, expiresAt } = await service.signUp(c.req.valid("json"));
    setSessionCookie(c, token, expiresAt);
    return c.json(user, 201);
  })
  .post("/sign-in", authLimit, validate("json", credentialsSchema), async (c) => {
    const { user, token, expiresAt } = await service.signIn(c.req.valid("json"));
    setSessionCookie(c, token, expiresAt);
    return c.json(user);
  })
  .post("/sign-out", async (c) => {
    const token = readSessionToken(c);
    if (token) await service.signOut(token);
    clearSessionCookie(c);
    return c.body(null, 204);
  })
  .get("/me", requireUser, (c) => c.json(c.get("user")));
