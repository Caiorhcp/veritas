import { expect, test } from "bun:test";
import { credentialsSchema, projectInputSchema } from "./index";

test("project names are trimmed and cannot be blank", () => {
  expect(projectInputSchema.parse({ name: "  Website  " }).name).toBe("Website");
  expect(projectInputSchema.safeParse({ name: "   " }).success).toBe(false);
});

test("passwords shorter than 12 characters are rejected", () => {
  const result = credentialsSchema.safeParse({ email: "a@example.com", password: "short" });
  expect(result.success).toBe(false);
});
