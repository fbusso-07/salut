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

test("Group gift page: a friend chips in without an account and reaches Stripe's secure page", async ({ page }, info) => {
  // E2E_OPEN_GIFT = the robot's test gift (/g/robot-test). Desktop only, so each run adds one unpaid try.
  const slug = process.env.E2E_OPEN_GIFT;
  test.skip(!slug || info.project.name !== "desktop", "Runs on desktop when E2E_OPEN_GIFT is set");
  await page.goto(`/g/${slug}`);
  await expect(page.getByRole("progressbar", { name: "Money raised" })).toBeVisible();
  await page.getByRole("button", { name: "Other amount" }).filter({ visible: true }).first().click();
  await page.getByLabel("Your amount in US dollars").fill("5");
  await page.locator("input[name=name]").filter({ visible: true }).first().fill("Salut Robot");
  await page.getByRole("button", { name: /^Pay US\$5/ }).filter({ visible: true }).first().click();
  // Stripe's secure form: inside the gift page (embedded) or on Stripe's own page. The robot never pays.
  const inPage = page.locator('iframe[src*="stripe.com"][src*="embedded"]').first();
  await Promise.race([page.waitForURL(/checkout\.stripe\.com/, { timeout: 30_000 }).catch(() => {}), inPage.waitFor({ timeout: 30_000 }).catch(() => {})]);
  if (page.url().includes("checkout.stripe.com")) await expect(page.getByText(/\$5\.00/).first()).toBeVisible({ timeout: 20_000 });
  else await expect(page.frameLocator('iframe[src*="stripe.com"][src*="embedded"]').first().getByText(/\$5\.00/).first()).toBeVisible({ timeout: 20_000 });
});

test("Search suggests gifts, places and occasions while typing", async ({ page }) => {
  await page.goto("/gifts");
  await page.getByRole("combobox", { name: "Search gifts" }).fill("buenos");
  const list = page.getByRole("listbox", { name: "Suggestions" });
  await expect(list).toBeVisible();
  await expect(list.getByRole("option").first()).toContainText("Buenos Aires");
  await list.getByRole("option").first().click();
  await expect(page).toHaveURL(/\/cities\/buenos-aires/);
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
