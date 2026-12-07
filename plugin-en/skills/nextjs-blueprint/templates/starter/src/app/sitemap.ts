import type { MetadataRoute } from "next";

// Public, indexable pages only. Signed-in pages never go here.
export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.BETTER_AUTH_URL ?? "http://localhost:3000";
  return [{ url: `${base}/`, changeFrequency: "monthly", priority: 1 }];
}
