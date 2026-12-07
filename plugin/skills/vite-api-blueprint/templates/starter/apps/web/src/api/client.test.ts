import { projectSchema } from "@acme/shared";
import { afterEach, expect, test, vi } from "vitest";
import { z } from "zod";
import { ApiError, api } from "./client";

const respond = (status: number, body?: unknown) =>
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response(body === undefined ? null : JSON.stringify(body), { status })),
  );

afterEach(() => vi.unstubAllGlobals());

test("parses a successful response with the shared schema", async () => {
  const project = {
    id: "0190a6e4-8f1e-7c3a-9b2d-4e5f6a7b8c9d",
    name: "Site",
    description: null,
    createdAt: "2026-12-01T10:00:00.000Z",
  };
  respond(200, project);
  await expect(api("/projects/x", projectSchema)).resolves.toEqual(project);
});

test("turns the API error body into an ApiError", async () => {
  respond(409, { error: { code: "CONFLICT", message: "Email taken", requestId: "r1" } });
  const error = (await api("/auth/sign-up", z.unknown()).catch((e) => e)) as ApiError;
  expect(error).toBeInstanceOf(ApiError);
  expect(error.status).toBe(409);
  expect(error.body.code).toBe("CONFLICT");
});

test("a response that breaks the contract is rejected", async () => {
  respond(200, { id: 1 });
  await expect(api("/projects/x", projectSchema)).rejects.toBeInstanceOf(z.ZodError);
});

test("204 resolves to undefined", async () => {
  respond(204);
  await expect(api("/auth/sign-out", z.undefined(), { method: "POST" })).resolves.toBeUndefined();
});
