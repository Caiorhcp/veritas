import { z } from "zod";

export const signInSchema = z.object({
  // Normalize first, then validate: z.email().trim() would reject "  ana@x.com" before trimming.
  email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email")),
  password: z.string().min(8, "At least 8 characters"),
});

export type SignInInput = z.input<typeof signInSchema>;
export type SignInValues = z.output<typeof signInSchema>;
