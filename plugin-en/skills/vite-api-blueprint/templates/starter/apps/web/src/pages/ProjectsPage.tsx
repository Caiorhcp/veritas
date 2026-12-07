import { ProjectForm } from "@/features/projects/ProjectForm";
import { ProjectList } from "@/features/projects/ProjectList";

export function ProjectsPage() {
  return (
    <div className="grid gap-6">
      <h1 className="text-2xl font-semibold">Projects</h1>
      <ProjectForm />
      <ProjectList />
    </div>
  );
}
