import { beforeAll, describe, expect, it, vi } from "vitest";
import { createTestDb, insertUser } from "@/test/db";

// The repository imports `db` from @/lib/db; point it at an in-process Postgres.
vi.mock("@/lib/db", async () => ({ db: await createTestDb() }));

const { db } = await import("@/lib/db");
const service = await import("./service");

beforeAll(async () => {
  await insertUser(db as never, "alice");
  await insertUser(db as never, "bob");
});

describe("projects service", () => {
  it("creates and lists a project for its owner", async () => {
    const created = await service.createProject("alice", { name: "  Website  ", description: "" });
    expect(created.name).toBe("Website");
    expect(created.description).toBeNull();
    const list = await service.listProjects("alice");
    expect(list.map((p) => p.id)).toContain(created.id);
  });

  it("rejects invalid input with a ZodError", async () => {
    await expect(service.createProject("alice", { name: "" })).rejects.toThrow("Name is required");
  });

  it("never returns another user's project", async () => {
    const p = await service.createProject("alice", { name: "Private" });
    await expect(service.getProject("bob", p.id)).rejects.toThrow("Project not found.");
    await expect(service.deleteProject("bob", p.id)).rejects.toThrow("Project not found.");
    expect(await service.getProject("alice", p.id)).toMatchObject({ name: "Private" });
  });

  it("rejects a malformed id before touching the database", async () => {
    await expect(service.getProject("alice", "not-a-uuid")).rejects.toThrow();
  });
});
