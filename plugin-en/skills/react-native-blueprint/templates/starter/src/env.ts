import { z } from "zod";

// EXPO_PUBLIC_* is inlined at bundle time, so it must be read with the full literal name.
const schema = z.object({
  EXPO_PUBLIC_API_URL: z.url(),
});

export const env = schema.parse({
  EXPO_PUBLIC_API_URL: process.env.EXPO_PUBLIC_API_URL,
});
