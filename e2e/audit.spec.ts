import { test, expect, type Page } from "@playwright/test";

// Full audit of the LIVE public site: every public page and every gift page, on desktop and phone.
// For each page it checks: it loads (<400), no JavaScript errors, no console errors, nothing wider than the screen,
// every image that loaded has real pixels, and every internal link answers. It only reads pages.

const STATIC = [
  "/", "/gifts", "/gifts?kind=experience", "/gifts?type=keep", "/gifts?city=buenos-aires&price=u75", "/gifts?q=wine",
  "/occasions", "/occasions/birthday", "/occasions/wedding", "/occasions/anniversary", "/occasions/farewell", "/occasions/baby", "/occasions/thanks", "/occasions/team",
  "/cities/new-york", "/cities/buenos-aires", "/cities/mendoza",
  "/teams", "/how-it-works", "/standard", "/venues", "/venues/apply", "/quiz", "/redeem", "/contact", "/moments", "/privacy", "/terms",
];

async function giftSlugs(page: Page) {
  await page.goto("/gifts");
  const hrefs = await page.$$eval("a[href^='/gifts/']", (as) => as.map((a) => a.getAttribute("href")!));
  return [...new Set(hrefs)].filter((h) => /^\/gifts\/[a-z0-9-]+$/.test(h));
}

test("audit every public page", async ({ page, request }, info) => {
  test.setTimeout(15 * 60_000);
  const problems: string[] = [];
  const links = new Set<string>();
  const pages = [...STATIC, ...(await giftSlugs(page))];

  for (const path of pages) {
    const errors: string[] = [];
    const onConsole = (m: { type: () => string; text: () => string }) => {
      if (m.type() === "error" && !/favicon|Failed to load resource: the server responded with a status of 40[134]/.test(m.text())) errors.push(m.text().slice(0, 160));
    };
    // "Transition was skipped" is the browser cancelling a page animation when a new one starts: harmless.
    const onError = (e: Error) => { if (!/Transition was skipped/.test(e.message)) errors.push(`pageerror: ${e.message.slice(0, 160)}`); };
    page.on("console", onConsole);
    page.on("pageerror", onError);
    const res = await page.goto(path, { waitUntil: "networkidle" }).catch((e) => (errors.push(`goto: ${String(e).slice(0, 120)}`), null));
    if (res && res.status() >= 400) problems.push(`${path} → HTTP ${res.status()}`);
    // Scroll to the bottom so lazy images and sections load
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 700) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 80)); }
    });
    await page.waitForTimeout(600);
    const info2 = await page.evaluate(() => {
      const w = document.documentElement.clientWidth;
      const wide = [...document.querySelectorAll("body *")]
        .filter((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.right > w + 2 && getComputedStyle(el).position !== "fixed" && !el.closest("[class*='overflow-x-auto'],[class*='overflow-hidden'],dialog"); })
        .slice(0, 3)
        .map((el) => `${el.tagName.toLowerCase()}.${String(el.className).slice(0, 60)}`);
      const broken = [...document.images].filter((i) => i.complete && i.currentSrc && i.naturalWidth === 0).map((i) => i.currentSrc.slice(0, 120));
      const noAlt = [...document.images].filter((i) => !i.hasAttribute("alt")).length;
      const hrefs = [...document.querySelectorAll("a[href^='/']")].map((a) => a.getAttribute("href")!);
      const h1 = document.querySelectorAll("h1").length;
      return { overflow: document.documentElement.scrollWidth > w + 1, wide, broken, noAlt, hrefs, h1, title: document.title };
    });
    if (info2.overflow) problems.push(`${path} → wider than the screen: ${info2.wide.join(" | ")}`);
    for (const b of info2.broken) problems.push(`${path} → broken image ${b}`);
    if (info2.noAlt) problems.push(`${path} → ${info2.noAlt} images without alt`);
    if (info2.h1 !== 1) problems.push(`${path} → ${info2.h1} h1 headings`);
    if (!info2.title || info2.title === "Salut") problems.push(`${path} → generic title "${info2.title}"`);
    for (const e of errors) problems.push(`${path} → ${e}`);
    info2.hrefs.forEach((h) => links.add(h.split("#")[0]));
    page.off("console", onConsole);
    page.off("pageerror", onError);
  }

  // Every internal link answers (only once per run: on desktop)
  if (info.project.name === "desktop") {
    for (const href of links) {
      if (!href || href.startsWith("/auth") || href.startsWith("/api")) continue;
      const r = await request.get(href, { maxRedirects: 5 }).catch(() => null);
      if (!r || r.status() >= 400) problems.push(`link ${href} → ${r ? r.status() : "no answer"}`);
    }
  }

  console.log(`\n==== AUDIT ${info.project.name}: ${pages.length} pages, ${links.size} links, ${problems.length} problems ====\n` + problems.join("\n"));
  expect(problems, problems.join("\n")).toEqual([]);
});
