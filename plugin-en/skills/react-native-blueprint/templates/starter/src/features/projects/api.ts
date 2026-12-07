import { useQuery } from "@tanstack/react-query";
import { z } from "zod";

import { api } from "@/services/api";

export const projectSchema = z.object({
  id: z.string(),
  name: z.string(),
  createdAt: z.iso.datetime({ offset: true }),
});
export type Project = z.infer<typeof projectSchema>;

export const projectKeys = { all: ["projects"] as const };

export function useProjects() {
  return useQuery({
    queryKey: projectKeys.all,
    queryFn: () => api.request("/projects", z.array(projectSchema)),
  });
}
