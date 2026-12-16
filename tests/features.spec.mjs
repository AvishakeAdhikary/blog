import { expect, test } from "@playwright/test";
import { withoutGiscusNoise } from "./giscus.mjs";

test("a Mermaid diagram renders once it is scrolled near the viewport", async ({ page }) => {
  const problems = [];
  page.on("console", (m) => (m.type() === "error" || m.type() === "warning") && problems.push(m.text()));
  page.on("pageerror", (e) => problems.push(e.message));
  await page.goto("./posts/transformer-architecture/");
  const diagram = page.locator("div.mermaid-diagram").first();
  // Nothing is fetched or rendered while the diagram is far below the fold.
  await expect(diagram.locator(".mermaid-canvas svg")).toHaveCount(0);
  await diagram.scrollIntoViewIfNeeded();
  // Mermaid is a large lazy chunk; Firefox under parallel load can need more than the default 5 s.
  await expect(diagram.locator(".mermaid-canvas svg")).toBeVisible({ timeout: 20_000 });
  expect(await withoutGiscusNoise(page, problems)).toEqual([]);
});

test("math renders without deprecated MathML attributes", async ({ page }) => {
  await page.goto("./posts/transformer-architecture/");
  await expect(page.locator(".katex").first()).toBeVisible();
  expect(await page.locator('math [mathvariant]:not([mathvariant="normal"])').count()).toBe(0);
});

test("the footer's copyright year follows the visitor's clock, not the build", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2031-06-01T10:00:00Z"));
  await page.goto("./about/");
  await expect(page.locator("footer")).toContainText("(c) 2031 ");
});

// llms.txt: the blog's own guide for AI assistants: every post, and the author brief from the
// knowledge export (no fact about the author is written in this repo).
test("llms.txt lists every post and carries the knowledge base's author brief", async ({ request }) => {
  const { readFileSync, readdirSync } = await import("node:fs");
  const res = await request.get("./llms.txt");
  expect(res.status()).toBe(200);
  const txt = await res.text();
  const posts = readdirSync(new URL("../content/posts/", import.meta.url), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
  for (const slug of posts) expect(txt).toContain(`/posts/${slug}/`);
  const brief = readFileSync(new URL("../content/knowledge/v1/llms/person.md", import.meta.url), "utf8");
  const summary = brief.split("\n").find((l) => l.startsWith("> "));
  expect(txt).toContain("## About the author");
  expect(txt).toContain(summary);
  expect(txt).not.toMatch(/^# .*\n[\s\S]*^# /m); // one top-level title only
});
