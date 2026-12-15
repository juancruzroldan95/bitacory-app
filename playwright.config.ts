import { defineConfig, devices } from "@playwright/test";

const baseURL = "http://127.0.0.1:4177";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  use: { baseURL, trace: "retain-on-failure" },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
  ],
  webServer: {
    command: "npm run build && npm run preview -- --host 127.0.0.1 --port 4177 --strictPort",
    url: baseURL,
    timeout: 120_000,
    env: {
      VITE_CONVEX_URL: "https://bitacory-test.convex.cloud",
      VERCEL_ENV: "preview",
      VITE_GA4_PREVIEW_MEASUREMENT_ID: "G-BITACORYTEST",
    },
  },
});
