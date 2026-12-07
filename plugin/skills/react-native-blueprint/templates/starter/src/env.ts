import { z } from "zod";

// EXPO_PUBLIC_* é embutido no bundle, então precisa ser lido com o nome literal completo.
const schema = z.object({
  EXPO_PUBLIC_API_URL: z.url(),
});

export const env = schema.parse({
  EXPO_PUBLIC_API_URL: process.env.EXPO_PUBLIC_API_URL,
});
