import { describe, expect, test } from "bun:test";
import { apiErrorSchema, userSchema } from "@acme/shared";
import { app } from "@/app";
import { call, signUp } from "./helpers";

// As respostas passam pelos schemas compartilhados: o teste também falha quando o contrato diverge.
const errorOf = async (res: Response) => apiErrorSchema.parse(await res.json()).error;

describe("auth", () => {
  test("sign-up sets an httpOnly session cookie that /auth/me accepts", async () => {
    const { res, cookie, email } = await signUp("Ana@Example.com");
    expect(res.status).toBe(201);
    expect(res.headers.get("set-cookie")).toContain("HttpOnly");
    expect(res.headers.get("set-cookie")).toContain("SameSite=Lax");
    const me = await call("/auth/me", { cookie });
    expect(me.status).toBe(200);
    expect(userSchema.parse(await me.json()).email).toBe(email.toLowerCase());
  });

  test("duplicate email is a 409 in the shared error shape", async () => {
    await signUp("dup@example.com");
    const { res } = await signUp("DUP@example.com");
    expect(res.status).toBe(409);
    const error = await errorOf(res);
    expect(error.code).toBe("CONFLICT");
    expect(error.requestId).toBeString();
  });

  test("wrong password is a 401 and sets no cookie", async () => {
    await signUp("bia@example.com");
    const res = await call("/auth/sign-in", {
      method: "POST",
      body: { email: "bia@example.com", password: "wrong-password-123" },
    });
    expect(res.status).toBe(401);
    expect(res.headers.get("set-cookie")).toBeNull();
  });

  test("sign-out revokes the session on the server", async () => {
    const { cookie } = await signUp();
    expect((await call("/auth/sign-out", { method: "POST", cookie })).status).toBe(204);
    expect((await call("/auth/me", { cookie })).status).toBe(401);
  });

  test("invalid input is a 422 with field details", async () => {
    const res = await call("/auth/sign-up", {
      method: "POST",
      body: { email: "x", password: "1" },
    });
    expect(res.status).toBe(422);
    const error = await errorOf(res);
    expect(error.code).toBe("VALIDATION");
    expect(error.details).toEqual([
      { path: "email", message: expect.any(String) },
      { path: "password", message: expect.any(String) },
    ]);
  });

  test("a cross-site form post is rejected by the CSRF check", async () => {
    const res = await app.request("/auth/sign-out", {
      method: "POST",
      headers: {
        origin: "https://evil.example",
        "content-type": "application/x-www-form-urlencoded",
      },
    });
    expect(res.status).toBe(403);
  });

  test("sign-in is rate limited per client IP", async () => {
    const headers = { "x-forwarded-for": "203.0.113.7" };
    const body = { email: "nobody@example.com", password: "wrong-password-123" };
    for (let i = 0; i < 10; i++) {
      expect((await call("/auth/sign-in", { method: "POST", body, headers })).status).toBe(401);
    }
    const blocked = await call("/auth/sign-in", { method: "POST", body, headers });
    expect(blocked.status).toBe(429);
    expect(blocked.headers.get("retry-after")).toBeTruthy();
  });
});
