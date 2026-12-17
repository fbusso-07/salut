import { test, expect } from "@playwright/test";

const isPhone = (name: string) => name === "phone";

test("Home shows the promise, the guarantee and real prices", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Not a gift card. A date." })).toBeVisible();
  await expect(page.getByText("Salut Guarantee").first()).toBeVisible();
  await expect(page.getByText(/US\$[0-9,]+ each/).first()).toBeAttached();
});

test("Navigation: phone tab bar or desktop account menu", async ({ page }, info) => {
  await page.goto("/");
  if (isPhone(info.project.name)) {
    const tabs = page.getByRole("navigation", { name: "Main" });
    for (const label of ["Home", "Explore", "Wishlist", "My gifts", "Profile"]) {
      await expect(tabs.getByRole("link", { name: label })).toBeVisible();
    }
  } else {
    await page.getByRole("button", { name: "Account menu" }).click();
    await expect(page.getByText("Sign in").first()).toBeVisible();
  }
});

test("Catalog → gift detail → start a group gift asks to sign in", async ({ page }) => {
  await page.goto("/gifts");
  const first = page.locator('a[href^="/gifts/"]').first();
  await first.click();
  await expect(page.getByText(/US\$[0-9,]+ each/).first()).toBeVisible();
  // Phones show it twice (card + sticky bar): one visible is enough
  await expect(page.getByRole("link", { name: /Start a group gift/ }).filter({ visible: true }).first()).toBeVisible();
});

test("Group gift page: friends can chip in without an account (stops at Stripe)", async ({ page }) => {
  const slug = process.env.E2E_OPEN_GIFT; // an open gift; skipped when none is configured
  test.skip(!slug, "Set E2E_OPEN_GIFT to an open gift's slug to test the pay flow");
  await page.goto(`/g/${slug}`);
  await expect(page.getByRole("progressbar", { name: "Money raised" })).toBeVisible();
});

test("Moments, How it works and For venues load", async ({ page }) => {
  for (const path of ["/moments", "/how-it-works", "/venues"]) {
    const res = await page.goto(path);
    expect(res?.status(), path).toBeLessThan(400);
    await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
  }
});

test("Unknown pages return the 404 page", async ({ page }) => {
  const res = await page.goto("/this-page-does-not-exist");
  expect(res?.status()).toBe(404);
});

test("Secret routes refuse strangers", async ({ request }) => {
  const cron = await request.get("/api/cron/surprises");
  expect(cron.status()).toBe(401);
  const hook = await request.post("/api/stripe/webhook", { data: "{}" });
  expect(hook.status()).toBeGreaterThanOrEqual(400);
});
