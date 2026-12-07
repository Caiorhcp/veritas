import { z } from "zod";

// Shared by the form (instant feedback) and by Better Auth's own server checks.
export const signInInput = z.object({
  email: z.email("Enter a valid email"),
  password: z.string().min(8, "Use at least 8 characters").max(128),
});

export const signUpInput = signInInput.extend({
  name: z.string().trim().min(1, "Name is required").max(80),
});
