import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  timeout: 30_000,
  use: {
    baseURL: "http://localhost:3000",
  },
  // Next dev holds a project-wide lock, so local runs reuse the app on :3000.
  webServer: {
    command: process.env.CI ? "npm run start -- --port 3000" : "npm run dev -- --port 3000",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
