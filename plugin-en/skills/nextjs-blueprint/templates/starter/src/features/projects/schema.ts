import { z } from "zod";

// The boundary contract: everything that enters the feature passes through here.
export const projectInput = z.object({
  name: z.string().trim().min(1, "Name is required").max(80, "Use at most 80 characters"),
  description: z
    .string()
    .trim()
    .max(500, "Use at most 500 characters")
    .transform((v) => (v === "" ? null : v))
    .nullable()
    .default(null),
});

export type ProjectInput = z.input<typeof projectInput>;

export const projectId = z.uuid();
