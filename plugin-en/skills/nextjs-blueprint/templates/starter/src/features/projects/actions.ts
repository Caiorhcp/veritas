"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/session";
import { toActionError, type ActionResult } from "@/lib/errors";
import * as service from "./service";

// Thin adapters: authenticate, read the form, call the service, refresh the route.
// A Server Action is a public POST endpoint; requireUser() is not optional.

export async function createProjectAction(_prev: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const user = await requireUser();
  try {
    await service.createProject(user.id, {
      name: String(formData.get("name") ?? ""),
      description: String(formData.get("description") ?? ""),
    });
  } catch (err) {
    return toActionError(err);
  }
  revalidatePath("/projects");
  return { ok: true, data: undefined };
}

export async function deleteProjectAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  await service.deleteProject(user.id, String(formData.get("id") ?? ""));
  revalidatePath("/projects");
}
