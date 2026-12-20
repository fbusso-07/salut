import { defineConfig, devices } from "@playwright/test";

// The purchase robot (manual only): pays US$5 with Stripe's TEST card on the robot's test gift.
export default defineConfig({
  testDir: "./e2e-purchase",
  retries: 0,
  reporter: [["list"]],
  use: { baseURL: process.env.E2E_BASE_URL ?? "https://salut-beta.vercel.app", trace: "off" },
  projects: [{ name: "desktop", use: { ...devices["Desktop Chrome"] } }],
});
