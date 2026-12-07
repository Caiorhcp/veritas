import { Button } from "@/components/atoms/Button";
import { useDeleteProject, useProjects } from "./api";

export function ProjectList() {
  const projects = useProjects();
  const remove = useDeleteProject();

  if (projects.isPending) return <p className="text-muted">Loading projects…</p>;
  if (projects.isError) {
    return (
      <p role="alert" className="text-danger">
        Could not load projects.
      </p>
    );
  }
  if (projects.data.items.length === 0) {
    return <p className="text-muted">No projects yet. Add the first one above.</p>;
  }

  return (
    <ul className="divide-y divide-border rounded-card border border-border">
      {projects.data.items.map((project) => (
        <li key={project.id} className="flex items-center justify-between gap-4 px-4 py-2">
          <span className="truncate">{project.name}</span>
          <Button
            variant="danger"
            aria-label={`Delete ${project.name}`}
            disabled={remove.isPending}
            onClick={() => remove.mutate(project.id)}
          >
            Delete
          </Button>
        </li>
      ))}
    </ul>
  );
}
