import { projectInputSchema } from "@acme/shared";
import { Hono } from "hono";
import { z } from "zod";
import { validate } from "@/lib/validate";
import { type AuthEnv, requireUser } from "@/modules/auth/session";
import * as service from "./service";

const idParam = z.object({ id: z.uuid() });

export const projectRoutes = new Hono<AuthEnv>()
  .use(requireUser)
  .get("/", async (c) => c.json({ items: await service.list(c.get("user").id) }))
  .post("/", validate("json", projectInputSchema), async (c) =>
    c.json(await service.create(c.get("user").id, c.req.valid("json")), 201),
  )
  .get("/:id", validate("param", idParam), async (c) =>
    c.json(await service.get(c.get("user").id, c.req.valid("param").id)),
  )
  .patch(
    "/:id",
    validate("param", idParam),
    validate("json", projectInputSchema.partial()),
    async (c) =>
      c.json(await service.update(c.get("user").id, c.req.valid("param").id, c.req.valid("json"))),
  )
  .delete("/:id", validate("param", idParam), async (c) => {
    await service.remove(c.get("user").id, c.req.valid("param").id);
    return c.body(null, 204);
  });
