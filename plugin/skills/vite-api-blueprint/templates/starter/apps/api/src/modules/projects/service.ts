import type { Project, ProjectInput } from "@acme/shared";
import { AppError, notFound } from "@/lib/errors";
import * as repo from "./repository";

type Row = NonNullable<Awaited<ReturnType<typeof repo.findOwned>>>;

// Converte a linha para o contrato compartilhado: ownerId e updatedAt ficam dentro da API.
const toProject = (row: Row): Project => ({
  id: row.id,
  name: row.name,
  description: row.description,
  createdAt: row.createdAt.toISOString(),
});

export async function list(ownerId: string) {
  return (await repo.listByOwner(ownerId)).map(toProject);
}

export async function get(ownerId: string, id: string) {
  const row = await repo.findOwned(ownerId, id);
  if (!row) throw notFound("Project");
  return toProject(row);
}

export async function create(ownerId: string, input: ProjectInput) {
  const row = await repo.insert(ownerId, input);
  if (!row) throw new AppError("INTERNAL", 500, "Insert returned no row");
  return toProject(row);
}

export async function update(ownerId: string, id: string, input: Partial<ProjectInput>) {
  const row = await repo.updateOwned(ownerId, id, input);
  if (!row) throw notFound("Project");
  return toProject(row);
}

export async function remove(ownerId: string, id: string) {
  if (!(await repo.deleteOwned(ownerId, id))) throw notFound("Project");
}
