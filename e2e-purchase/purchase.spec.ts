import { test, expect, type Page } from "@playwright/test";

// The purchase robot: a friend chips in US$5 on the robot's TEST gift (/g/robot-test) with Stripe's
// test card 4242, exactly like a real person, and then checks that Stripe told Salut (webhook) and the
// money shows on the gift page. Stripe is in test mode, so no real money moves. Run by hand only.

const GIFT = "/g/robot-test";

async function raisedDollars(page: Page) {
  // The progress bar has a hidden line for screen readers: "US$15 of US$1,000"
  const text = await page.locator(".sr-only", { hasText: /of US\$/ }).first().textContent();
  return Number((text ?? "").split(" of ")[0].replace(/[^0-9.]/g, ""));
}

test("a friend pays with a card and the gift page shows it", async ({ page }) => {
  test.setTimeout(3 * 60_000);

  await page.goto(GIFT);
  const before = await raisedDollars(page);
  console.log(`AUDIT raised before: US$${before}`);

  // 1. Fill Salut's pay form: other amount US$5, a name and a message
  const chipIn = page.getByRole("button", { name: /chip in/i }).filter({ visible: true });
  if (await chipIn.count()) await chipIn.first().click();
  await page.getByRole("button", { name: "Other amount" }).filter({ visible: true }).first().click();
  await page.getByLabel("Your amount in US dollars").fill("5");
  await page.locator("input[name=name]").filter({ visible: true }).first().fill("Salut Robot");
  await page.locator("textarea[name=note]").filter({ visible: true }).first().fill("Automatic test payment (Stripe test mode).");
  await page.getByRole("button", { name: /^Pay US\$5/ }).filter({ visible: true }).first().click();

  // 2. Stripe Checkout (Stripe's own page) with the test card
  await page.waitForURL(/checkout\.stripe\.com/, { timeout: 30_000 });
  console.log("AUDIT reached Stripe Checkout");
  await page.waitForLoadState("networkidle").catch(() => {});
  if (!(await page.locator("#cardNumber").isVisible().catch(() => false))) {
    // Stripe changes its page now and then: print what it shows so the robot can be updated
    console.log("AUDIT frames: " + page.frames().map((f) => f.url().slice(0, 80)).join(" | "));
    console.log((await page.locator("body").ariaSnapshot()).split("\n").slice(0, 80).map((l) => "AUDIT " + l).join("\n"));
  }
  const email = page.locator("#email");
  if (await email.isVisible().catch(() => false)) await email.fill("robot@example.com");
  const cardTab = page.locator('[data-testid="card-accordion-item-button"]');
  if (await cardTab.isVisible().catch(() => false)) await cardTab.click();
  await page.locator("#cardNumber").fill("4242424242424242");
  await page.locator("#cardExpiry").fill("12 / 34");
  await page.locator("#cardCvc").fill("123");
  const holder = page.locator("#billingName");
  if (await holder.isVisible().catch(() => false)) await holder.fill("Salut Robot");
  const zip = page.locator("#billingPostalCode");
  if (await zip.isVisible().catch(() => false)) await zip.fill("10001");
  const saveWithLink = page.locator("#enableStripePass");
  if (await saveWithLink.isChecked().catch(() => false)) await saveWithLink.uncheck();
  await page.locator('[data-testid="hosted-payment-submit-button"], .SubmitButton').first().click();

  // 3. Back on Salut: the payer sees their own thank-you
  await page.waitForURL(/\/g\/robot-test\?paid=/, { timeout: 60_000 });
  await expect(page.getByRole("heading", { name: /Thank you, Salut/ })).toBeVisible();
  console.log("AUDIT back on Salut with the thank-you");

  // 4. Stripe's webhook marks the payment as paid: the raised amount goes up by US$5
  let after = before;
  for (let i = 0; i < 12 && after < before + 5; i++) {
    await page.waitForTimeout(5_000);
    await page.goto(GIFT);
    after = await raisedDollars(page);
  }
  console.log(`AUDIT raised after: US$${after}`);
  expect(after).toBeGreaterThanOrEqual(before + 5);
});
