import { AppError } from "@/lib/errors";
import { projectId, projectInput, type ProjectInput } from "./schema";
import * as repo from "./repository";

// Business rules. Receives the user id from the caller (action, route, job),
// never reads cookies or headers, so it runs the same in tests and in a cron.

export const MAX_PROJECTS_PER_USER = 50;

export function listProjects(userId: string) {
  return repo.listByOwner(userId);
}

export async function getProject(userId: string, id: string) {
  const row = await repo.findOwned(userId, projectId.parse(id));
  if (!row) throw new AppError("NOT_FOUND", "Project not found.");
  return row;
}

export async function createProject(userId: string, input: ProjectInput) {
  const data = projectInput.parse(input);
  const existing = await repo.listByOwner(userId);
  if (existing.length >= MAX_PROJECTS_PER_USER) {
    throw new AppError("CONFLICT", `You can have at most ${MAX_PROJECTS_PER_USER} projects.`);
  }
  return repo.insert(userId, data);
}

export async function updateProject(userId: string, id: string, input: ProjectInput) {
  const row = await repo.updateOwned(userId, projectId.parse(id), projectInput.parse(input));
  if (!row) throw new AppError("NOT_FOUND", "Project not found.");
  return row;
}

export async function deleteProject(userId: string, id: string) {
  const deleted = await repo.deleteOwned(userId, projectId.parse(id));
  if (!deleted) throw new AppError("NOT_FOUND", "Project not found.");
}
