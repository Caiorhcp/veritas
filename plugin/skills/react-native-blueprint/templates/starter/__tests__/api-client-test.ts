import { z } from "zod";

import { ApiError, createApiClient } from "@/services/api-client";

const json = (status: number, body: unknown) =>
  new Response(body === undefined ? null : JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

function setup(routes: (path: string, auth: string | null) => Response) {
  let stored: string | null = "refresh-1";
  const storage = {
    getRefreshToken: jest.fn(async () => stored),
    setRefreshToken: jest.fn(async (t: string) => {
      stored = t;
    }),
    clear: jest.fn(async () => {
      stored = null;
    }),
  };
  const fetchFn = jest.fn(async (url: string | URL | Request, init?: RequestInit) => {
    const headers = (init?.headers ?? {}) as Record<string, string>;
    return routes(String(url).replace("http://api.test", ""), headers.Authorization ?? null);
  });
  const onSessionEnd = jest.fn();
  const client = createApiClient({ baseUrl: "http://api.test", storage, onSessionEnd, fetchFn: fetchFn as typeof fetch });
  return { client, storage, fetchFn, onSessionEnd, stored: () => stored };
}

const ok = z.object({ ok: z.boolean() });

test("refreshes once on 401, rotates the refresh token and retries", async () => {
  const { client, stored } = setup((path, auth) => {
    if (path === "/auth/refresh") return json(200, { accessToken: "access-2", refreshToken: "refresh-2" });
    return auth === "Bearer access-2" ? json(200, { ok: true }) : json(401, { error: { code: "UNAUTHENTICATED", message: "no" } });
  });
  await expect(client.request("/me", ok)).resolves.toEqual({ ok: true });
  expect(stored()).toBe("refresh-2");
});

test("parallel 401s share a single refresh call", async () => {
  const { client, fetchFn } = setup((path, auth) => {
    if (path === "/auth/refresh") return json(200, { accessToken: "a2", refreshToken: "r2" });
    return auth === "Bearer a2" ? json(200, { ok: true }) : json(401, null);
  });
  await Promise.all([client.request("/a", ok), client.request("/b", ok), client.request("/c", ok)]);
  const refreshCalls = fetchFn.mock.calls.filter(([url]) => String(url).endsWith("/auth/refresh"));
  expect(refreshCalls).toHaveLength(1);
});

test("a rejected refresh clears storage and ends the session", async () => {
  const { client, storage, onSessionEnd } = setup(() => json(401, { error: { code: "UNAUTHENTICATED", message: "expired" } }));
  await expect(client.request("/me", ok)).rejects.toMatchObject({ status: 401, code: "UNAUTHENTICATED" });
  expect(storage.clear).toHaveBeenCalled();
  expect(onSessionEnd).toHaveBeenCalledTimes(1);
});

test("maps the error body and network failures to ApiError", async () => {
  const { client } = setup(() => json(422, { error: { code: "VALIDATION", message: "bad name" } }));
  await expect(client.request("/projects", ok, { method: "POST", body: {} })).rejects.toEqual(
    new ApiError(422, "VALIDATION", "bad name"),
  );

  const offline = createApiClient({
    baseUrl: "http://api.test",
    storage: { getRefreshToken: async () => null, setRefreshToken: async () => {}, clear: async () => {} },
    onSessionEnd: () => {},
    fetchFn: (() => Promise.reject(new TypeError("Network request failed"))) as typeof fetch,
  });
  await expect(offline.request("/me", ok)).rejects.toMatchObject({ status: 0, code: "NETWORK" });
});

test("rejects a response that does not match the schema", async () => {
  const { client } = setup(() => json(200, { ok: "yes" }));
  await expect(client.request("/me", ok)).rejects.toBeInstanceOf(z.ZodError);
});
