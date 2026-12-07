import { Button } from "@/components/atoms/button";
import { requireUser } from "@/lib/session";
import { listProjects } from "../service";
import { deleteProjectAction } from "../actions";

// Server Component organism: reads the session and the data itself, so the
// page around it can stay static and stream this part behind <Suspense>.
export async function ProjectList() {
  const user = await requireUser();
  const projects = await listProjects(user.id);

  if (projects.length === 0) {
    return <p className="text-fg-muted">No projects yet. Add the first one above.</p>;
  }

  return (
    <ul className="flex flex-col gap-3">
      {projects.map((p) => (
        <li key={p.id} className="flex items-start justify-between gap-4 rounded-lg border border-border bg-surface p-4 shadow-sm">
          <div>
            <h3 className="font-medium">{p.name}</h3>
            {p.description ? <p className="text-sm text-fg-muted">{p.description}</p> : null}
          </div>
          <form action={deleteProjectAction}>
            <input type="hidden" name="id" value={p.id} />
            <Button type="submit" variant="ghost" aria-label={`Delete ${p.name}`}>
              Delete
            </Button>
          </form>
        </li>
      ))}
    </ul>
  );
}
