import { defineConfig, devices } from "@playwright/test";

// End-to-end checks of the LIVE site (or E2E_BASE_URL). They only read pages and stop at Stripe's
// checkout page without paying, so they never create fake payments in the real database.
export default defineConfig({
  testDir: "./e2e",
  timeout: 45_000,
  retries: 1,
  reporter: [["list"]],
  use: {
    baseURL: process.env.E2E_BASE_URL ?? "https://salut-beta.vercel.app",
    trace: "off",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "phone", use: { ...devices["Pixel 7"] } },
  ],
});
