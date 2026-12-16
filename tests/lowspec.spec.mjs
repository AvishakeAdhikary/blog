import { test } from "@playwright/test";
import { GISCUS_NOISE } from "./giscus.mjs";
import { assertBudget, measure, prepare } from "./lowspec.mjs";

// CPU 4x slower, software GL, laptop viewport. Budgets: Core Web Vitals "good" for
// LCP/INP, and caps with headroom over the measured baseline for the rest. The post
// carries code, math and a Mermaid diagram: the heaviest page type.
const BUDGET = { lcp: 2500, inp: 200, maxLongTask: 400, heapMB: 40, domNodes: 2500, webglContexts: 0 };
// Laying out a Mermaid diagram is one task (~100 ms at full speed, ~400 ms at 4x) that
// Mermaid cannot split; it runs only once a diagram nears the viewport.
const DIAGRAM_PAGE = { ...BUDGET, maxLongTask: 600 };
const BUDGETS = { "/posts/transformer-architecture/": DIAGRAM_PAGE };

for (const route of ["/", "/posts/", "/posts/transformer-architecture/"]) {
  test(`${route} stays inside the low-spec budget`, async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 768 });
    const probe = await prepare(page, { cpu: 4, ignoreConsole: GISCUS_NOISE });
    await page.goto(`.${route}`, { waitUntil: "load" });
    const loaded = await page.evaluate(() => performance.now());
    await page.waitForTimeout(800);
    await page.keyboard.press("Tab");
    await page.mouse.wheel(0, 1500);
    await page.waitForTimeout(1500);
    const m = await measure(page, probe, { sinceMs: loaded });
    console.log(`low-spec ${route}: ${JSON.stringify(m)}`);
    assertBudget(m, BUDGETS[route] ?? BUDGET);
    if (probe.console.length) throw new Error(probe.console.join("\n"));
  });
}
