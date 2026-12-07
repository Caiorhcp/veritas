import type { Metadata } from "next";
import { Suspense } from "react";
import { ProjectForm } from "@/features/projects/components/project-form";
import { ProjectList } from "@/features/projects/components/project-list";

export const metadata: Metadata = { title: "Projects", robots: { index: false } };

// The heading and form are part of the static shell; the user's list reads
// cookies, so it streams in behind Suspense (required with Cache Components).
export default function ProjectsPage() {
  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-2xl font-semibold">Projects</h1>
      <section aria-labelledby="new-project" className="flex flex-col gap-4">
        <h2 id="new-project" className="text-lg font-medium">
          New project
        </h2>
        <ProjectForm />
      </section>
      <section aria-labelledby="your-projects" className="flex flex-col gap-4">
        <h2 id="your-projects" className="text-lg font-medium">
          Your projects
        </h2>
        <Suspense fallback={<p className="text-fg-muted">Loading projects…</p>}>
          <ProjectList />
        </Suspense>
      </section>
    </div>
  );
}
