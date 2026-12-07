import { defineConfig, devices } from "@playwright/test";

// Runs the built SPA (vite preview, which reuses the /api proxy) against a real API and Postgres.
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
