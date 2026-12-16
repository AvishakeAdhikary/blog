import { expect, test } from "@playwright/test";
import { withoutGiscusNoise } from "./giscus.mjs";
import { checkSocialCard } from "./og.mjs";
import { exportedRoutes } from "./routes.mjs";

// Every page has a social card (opengraph-image.tsx per route: site, posts list, each post, about).
test("every page has a social card", async ({ request, browserName }) => {
  test.skip(browserName !== "chromium", "HTML check, browser-independent");
  for (const route of exportedRoutes("../out")) await checkSocialCard(request, `.${route}`, { site: "https://avishakeadhikary.github.io/blog" });
});

// Every exported page: 200, no console errors or warnings, no failed requests,
// nothing wider than the viewport.
for (const route of exportedRoutes("../out")) {
  for (const width of [390, 1440]) {
    test(`${route} at ${width}px`, async ({ page }) => {
      const problems = [];
      page.on("console", (m) => (m.type() === "error" || m.type() === "warning") && problems.push(`${m.type()}: ${m.text()}`));
      page.on("pageerror", (e) => problems.push(`pageerror: ${e.message}`));
      page.on("requestfailed", (r) => problems.push(`failed: ${r.url()} ${r.failure()?.errorText}`));
      page.on("response", (r) => r.status() >= 400 && problems.push(`${r.status()}: ${r.url()}`));
      await page.setViewportSize({ width, height: 900 });
      const res = await page.goto(`.${route}`, { waitUntil: "load" });
      expect(res?.status()).toBe(200);
      await page.waitForTimeout(600);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, "horizontal overflow").toBeLessThanOrEqual(1);
      expect(await withoutGiscusNoise(page, problems)).toEqual([]);
    });
  }
}
