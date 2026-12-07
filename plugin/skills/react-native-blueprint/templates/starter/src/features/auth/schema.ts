import { z } from "zod";

export const signInSchema = z.object({
  // Normaliza antes, valida depois: z.email().trim() rejeitaria "  ana@x.com" antes do trim.
  email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email")),
  password: z.string().min(8, "At least 8 characters"),
});

export type SignInInput = z.input<typeof signInSchema>;
export type SignInValues = z.output<typeof signInSchema>;
