import { expect, test } from "bun:test";
import { app } from "@/app";
import { openApiDocument } from "@/lib/openapi";

test("every route the app serves is documented in openapi.json", () => {
  const documented = Object.entries(openApiDocument.paths).flatMap(([path, ops]) =>
    Object.keys(ops).map((method) => `${method.toUpperCase()} ${path}`),
  );
  const served = app.routes
    .filter((r) => r.method !== "ALL")
    .map((r) => `${r.method} ${r.path.replace(/:(\w+)/g, "{$1}")}`);
  expect([...new Set(served)].sort()).toEqual(documented.sort());
});
