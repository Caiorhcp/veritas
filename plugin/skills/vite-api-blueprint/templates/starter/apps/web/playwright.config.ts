import { defineConfig, devices } from "@playwright/test";

// Roda a SPA buildada (vite preview, que reaproveita o proxy /api) contra uma API e um Postgres reais.
export default defineConfig({
  testDir: "e2e",
  use: { baseURL: "http://localhost:4173", trace: "on-first-retry" },
  retries: process.env.CI ? 1 : 0,
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: [
    {
      command: "bun run --cwd ../api start",
      url: "http://localhost:3000/health",
      env: { WEB_ORIGIN: "http://localhost:4173" },
      reuseExistingServer: !process.env.CI,
    },
    {
      command: "bun run preview --port 4173 --strictPort",
      url: "http://localhost:4173",
      reuseExistingServer: !process.env.CI,
    },
  ],
});
