import { describe, expect, test } from "bun:test";
import { apiErrorSchema, projectListSchema, projectSchema } from "@acme/shared";
import { z } from "zod";
import { call, signUp } from "./helpers";

// strictObject: um campo a mais (ownerId, por exemplo) vazando na resposta reprova o teste.
const readProject = async (res: Response) =>
  z.strictObject(projectSchema.shape).parse(await res.json());
const readList = async (res: Response) => projectListSchema.parse(await res.json()).items;

describe("projects", () => {
  test("requires a session", async () => {
    const res = await call("/projects");
    expect(res.status).toBe(401);
    expect(apiErrorSchema.parse(await res.json()).error.code).toBe("UNAUTHORIZED");
  });

  test("create, list, update and delete my own project", async () => {
    const { cookie } = await signUp();
    const created = await call("/projects", { method: "POST", cookie, body: { name: "  Site  " } });
    expect(created.status).toBe(201);
    const project = await readProject(created);
    expect(project.name).toBe("Site");

    expect((await readList(await call("/projects", { cookie }))).map((p) => p.id)).toEqual([
      project.id,
    ]);

    const path = `/projects/${project.id}`;
    const updated = await call(path, { method: "PATCH", cookie, body: { name: "Site v2" } });
    expect((await readProject(updated)).name).toBe("Site v2");

    expect((await call(path, { method: "DELETE", cookie })).status).toBe(204);
    expect((await call(path, { cookie })).status).toBe(404);
  });

  test("another user cannot read, change or delete my project", async () => {
    const owner = await signUp();
    const intruder = await signUp();
    const project = await readProject(
      await call("/projects", { method: "POST", cookie: owner.cookie, body: { name: "Private" } }),
    );
    const path = `/projects/${project.id}`;
    const as = intruder.cookie;

    expect((await call(path, { cookie: as })).status).toBe(404);
    expect((await call(path, { method: "PATCH", cookie: as, body: { name: "x" } })).status).toBe(
      404,
    );
    expect((await call(path, { method: "DELETE", cookie: as })).status).toBe(404);
    expect(await readList(await call("/projects", { cookie: as }))).toEqual([]);
    expect((await call(path, { cookie: owner.cookie })).status).toBe(200);
  });

  test("a malformed id is a 422, not a database error", async () => {
    const { cookie } = await signUp();
    expect((await call("/projects/not-a-uuid", { cookie })).status).toBe(422);
  });
});
