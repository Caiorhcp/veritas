import { type ProjectInput, projectListSchema, projectSchema } from "@acme/shared";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { api } from "@/api/client";

const projectsKey = ["projects"] as const;

export const useProjects = () =>
  useQuery({ queryKey: projectsKey, queryFn: () => api("/projects", projectListSchema) });

export function useCreateProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: ProjectInput) =>
      api("/projects", projectSchema, { method: "POST", body: input }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: projectsKey }),
  });
}

export function useDeleteProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api(`/projects/${id}`, z.undefined(), { method: "DELETE" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: projectsKey }),
  });
}
