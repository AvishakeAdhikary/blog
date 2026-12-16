# AGENTS.md

Instructions for AI coding agents (Claude Code, Codex, etc.) working in this repo. Read this before making changes.

## What this is

A personal blog — Next.js App Router, statically exported to GitHub Pages. Content is authored in
plain Markdown, not MDX. Author: Avishake Adhikary (ML engineer — LLMs, diffusion, multimodal).
Blog content should stay AI/ML-focused.

## Stack

- Next.js (App Router), React, TypeScript (strict).
- Tailwind CSS v4, `@tailwindcss/typography`. Theme colors are CSS custom properties
  (`--bg`, `--fg`, `--ink-muted`, `--ink-accent`, `--ink-accent-hover`, `--border`, `--code-bg`,
  `--ink-hud`; Tailwind names `bg`, `fg`, `muted`, `accent`, `accent-hover`, `border`, `code-bg`) defined in
  `src/app/globals.css` under `:root`/`[data-theme='dark']`/`[data-theme='light']`. Dark/light is a
  **custom** implementation (`src/components/ThemeProvider.tsx`, `data-theme` attribute + localStorage
  key `monolog:theme`) — not `next-themes`, and Tailwind's own `dark:` variant is **not** used anywhere
  in the codebase (theming happens purely through the CSS variables above, driven by `[data-theme]`
  selectors). When adding UI, reuse these CSS variables — never hardcode colors.
- Design language: the palette comes from `design-language`. `src/styles/tokens.css` is a copy of
  `design-language/tokens/tokens.css` (never edit it here); dark maps the blog variables onto the
  portfolio's tokens (`--signal`, `--foreground`…), light is derived from the same hue (a recorded
  divergence). The `--ink-` prefix keeps the blog's names clear of the tokens' own `--muted` and
  `--accent`. Post dates and reading time use the shared `.hud` label (Geist Mono). Focus ring:
  2px `--ring`, 3px offset. The body stays mono (JetBrains Mono): the blog's own reading voice.
  Open Graph images use the tokens' hex values (`design-language/tokens/tokens.hex.css`).
- Package manager: npm only (`package-lock.json`), strict peer resolution (no `legacy-peer-deps`).
  `overrides` lift KaTeX to the root version for `rehype-katex`/`micromark-extension-math` and
  `postcss-selector-parser` to 7 for `@tailwindcss/typography` (both carried advisories; the
  typography CSS output was verified byte-identical). `npm audit` must stay at zero.

## Directory map

- `content/posts/<slug>/index.md` — one post per folder, frontmatter via `gray-matter` (title, date,
  description, tags, cover, draft, author). Sibling `content/posts/<slug>/assets/` holds local images
  and videos referenced as `./assets/<file>`.
- `content/site.json` — editorial settings only (title, description, nav, locale, RSS path).
  The **author** (name, headline, tagline, summary, focus areas, X handle, GitHub/LinkedIn/Scholar
  links) comes from the knowledge base export: `npm run knowledge` fetches `v1/person.json` (and
  `v1/llms/person.md`, the author brief used by `/llms.txt`) into
  git-ignored `content/knowledge/`, and `scripts/site-config.mjs` (pure, also bundled into client
  components) merges the two. `src/lib/site.ts` uses it in the app; `scripts/read-site-config.mjs`
  in the RSS and sitemap scripts. Author keys in `site.json` fail the build.
- `content/about.md` — the hand-written part of the About page (topics, about this site, support).
  The introduction above it is generated from the knowledge base (`src/lib/about.ts`); never write
  claims about the author's experience into about.md (owner decision, 2026-12-15).
- `src/lib/markdown.ts` — the `unified`/`remark`/`rehype` pipeline that turns a post's Markdown body
  into the HTML stored on `Post.html`. This is the place to add new Markdown-level behavior (custom
  fenced-code handling, custom embed syntax, etc.) — see "Extending the pipeline" below.
- `src/components/MarkdownContent.tsx` — the client component that injects `post.html` via
  `dangerouslySetInnerHTML` and then progressively enhances the rendered DOM in a `useEffect` (copy
  buttons on code blocks, Mermaid diagram rendering, video facades, per-heading TTS buttons). New
  post-render DOM behavior belongs here, following the existing pattern: walk the root, attach
  listeners/inject elements, return a cleanup function.
- `src/app/posts/[slug]/page.tsx`, `src/app/about/page.tsx` — the two pages that render
  `<MarkdownContent>`.
- `scripts/prebuild.mjs` — runs at the start of every `dev`/`build`: builds the search index, the RSS
  feed, the sitemap, then copies each post's `assets/` folder into `public/posts/<slug>/assets/`.
  With `REQUIRE_GISCUS=1` (set by the deploy workflow) it first fails unless the Giscus category id is set.
- `scripts/build-rss.mjs` — see **"RSS is independent of the render pipeline"** below.
- Comments and reactions: Giscus (GitHub Discussions of this repo, "General" category), configured in
  `src/lib/env.ts`; the category id comes from the `GISCUS_CATEGORY_ID` repository variable. There are
  no view or like counters: a static site has nowhere honest to count them.
- `src/lib/rehype-mathml-variants.ts` — runs after `rehype-katex`: replaces the deprecated MathML
  `mathvariant` attribute with the Unicode styled letter (ℝ, 𝔼, ℒ…), which Firefox otherwise warns about.
- Editing: posts are Markdown files under `content/posts/`, written directly or through the owner's
  knowledge dashboard (which commits here). The site has no admin or API routes.
- `src/app/llms.txt/route.ts` — the static `/blog/llms.txt` for AI assistants: the blog, every post
  with its summary, then the author brief from the knowledge export (never written here).

## RSS is independent of the render pipeline

`scripts/build-rss.mjs` builds `public/feed.xml` by globbing `content/posts/*/index.md` directly and
reading each file's **frontmatter only** (`gray-matter`) — it never calls `renderMarkdown()` and never
sees the rendered HTML body. This means:

- Changes to the Markdown → HTML pipeline (new remark/rehype plugins, new embed syntax, Mermaid,
  video, etc.) **cannot** break the RSS feed, by construction.
- The RSS `description` is always just the frontmatter `description` (a summary), never full post
  content. If a future task asks for full-content RSS, that's a deliberate change to
  `scripts/build-rss.mjs`, not a bug fix.

## Extending the pipeline

`src/lib/markdown.ts` composes, in order: `remark-parse` → `remark-gfm` → `remark-math` →
`remark-rehype` (`allowDangerousHtml: true`) → `rehype-raw` → `rehype-slug` →
`rehype-autolink-headings` → `rehype-katex` → `rehypeMathmlVariants` → `rehype-pretty-code` (Shiki) → a custom ToC-extracting
visitor → `rehype-stringify`. `rehype-slug` gives every `h2`–`h4` a stable `id`; the ToC visitor
collects those into `Post.toc`, consumed by `src/components/TableOfContents.tsx`.

If you need a fenced code block (or any node) to bypass `rehype-pretty-code`'s Shiki highlighting,
transform it into something other than `pre > code` (e.g. a `div`) at the **remark** (mdast) stage,
before `remark-rehype` runs — see `src/lib/remark-mermaid.ts` for the pattern. Anything still shaped
like `pre > code` when `rehype-pretty-code` runs will get syntax-highlighted.

Local asset paths (`./assets/<file>` in Markdown or raw HTML `src`/`href`) are rewritten to
`{basePath}/posts/<slug>/assets/<file>` by `rewriteAssetPaths()` in `markdown.ts`, via a regex over the
raw Markdown string before parsing. This already covers video/image `src` and Markdown image syntax —
no changes needed there for new embed types that reuse `./assets/...` paths.

## Static export

`next.config.mjs` always sets `output: 'export'`; the site has no server routes. Next 16 writes
segment-prefetch files into nested folders on Windows only; `scripts/fix-export-segments.mjs` (run by
`npm run build`) flattens them and is a no-op elsewhere.

## Commands

- `npm run knowledge` — fetch the author's approved public facts (runs first in `dev` and `build`).
  Default source: the published export. Local: `PKB_SOURCE=../personal-knowledge-public`, or a
  preview with `PKB_SOURCE=../personal-knowledge-base/.cache/preview PKB_ALLOW_PREVIEW=1`.
- `npm run dev` — knowledge, `scripts/prebuild.mjs`, then `next dev`.
- `npm run build` — knowledge, prebuild, then the static export to `out/` (set
  `NEXT_PUBLIC_BASE_PATH=/blog` to build exactly as deployed; `npm test` needs the same variable,
  because the test server mounts `out/` at that base path).
- `npm run lint` (zero warnings) / `npm run typecheck` / `npm run format`.
- `npm run test:unit` — Node's test runner over `tests/unit/*.test.ts`.
- `npm test` — Playwright on the built `out/`: every exported route in Chromium, Firefox and WebKit at
  390/1440 px (200, silent console, no failed requests, no horizontal overflow), Mermaid/math features,
  then the low-spec budget alone (CPU 4x slower). `npm start` serves `out/` like GitHub Pages.
- Maintenance: `.github/workflows/maintenance.yml` (owner or fleet button only) runs
  `scripts/maintenance.mjs` with `.github/update-policy.json` (ESLint 9 / TypeScript 6 pins live there).
- `npm run clean` — removes `.next`, `out`, and generated `public/*.xml`/`public/search-index.json`.

## Conventions

- Verify changes with `lint`, `typecheck`, `test:unit`, `build` and `npm test`; look at anything
  visual yourself. Every bug gets a regression test.
- Prettier config: semicolons, single quotes, no trailing commas, 100-char width,
  `prettier-plugin-tailwindcss` for class sorting. Run `npm run format` before considering work done.
- New interactive UI (buttons, toolbars) should visually match the existing `.copy-code-btn` pattern in
  `src/styles/prose.css` (bordered, `var(--bg)`/`var(--ink-muted)`/`var(--border)`, accent color on hover)
  rather than introducing a new visual language.

<!-- ecosystem:start -->
## Ecosystem (shared by every repo; edit the canonical copy in design-language/templates/ECOSYSTEM.md)

This repo is one of ten owned by Avishake Adhikary (GitHub id 32614982). Each repo works on
its own; this section is the shared map, so a session opened in any single repo knows how it
fits. When all repos are cloned side by side in one folder, relative paths such as
`../personal-knowledge-public` work as written.

| Repo | Visibility | Role |
|---|---|---|
| `personal-knowledge-base` | private | Canonical facts (YAML entities + JSON Schemas), `pkb` CLI, MCP server, owner dashboard and contact gate (Cloudflare Workers). The only place facts change. |
| `personal-knowledge-public` | public, generated | Fail-closed export of approved public facts: `/v1/*.json`, `v1/llms/*.md`, schemas, types, sync client. One orphan commit; never edited by hand. Served at https://avishakeadhikary.github.io/personal-knowledge-public/ |
| `career-documents` | private | Tailored CVs and cover letters generated from the knowledge graph (Markdown, HTML, PDF, DOCX); every bullet cites fact ids. |
| `design-language` | public | Design system from the portfolio: tokens, foundations, recipes, templates (`maintenance.yml`, tests), agent skills. |
| `avishakeadhikary.github.io` | public | Portfolio and design authority. Owns the origin root: `robots.txt`, `/llms.txt`, `/.well-known/`, `/design/tokens.json`. |
| `Neural-Nexus-Studios` | public | The owner's one-person studio site (products, Store listings, legal pages). |
| `blog` | public | "monolog" blog; posts are Markdown, edited locally or in the dashboard's blog editor. |
| `OS-Portfolio` | public | Desktop-OS-style portfolio (Vue). |
| `3D-Portfolio` | public | Physics-driven 3D portfolio (vanilla ES modules, vendored three.js + Rapier). |
| `steam-profile-enhancer` | public | Standalone tool. Never consumes knowledge; only dependency updates are allowed. |

How facts flow:
1. The owner edits `personal-knowledge-base` (dashboard, CLI, or an AI change proposed as a PR).
2. `pkb publish` runs every gate: schema validation, visibility allowlist, the owner's approval
   hash, embargo dates, leak scan. Any failure publishes nothing.
3. Sites fetch only what they need at build time with `scripts/sync-knowledge.mjs`
   (sha256-checked against the manifest; failure fails the build, so the last deploy stays live).
   `PKB_SOURCE` overrides the source (a URL or a local folder). Fetched files are git-ignored.
4. A local preview export (`pkb preview`) skips only the approval gate; the sync client refuses it
   in CI and unless `PKB_ALLOW_PREVIEW=1`, so unapproved data never ships.

How design flows: the portfolio's `globals.css` → `/design/tokens.json` → `design-language`
token files → each site adapts them (recorded divergences allowed). The portfolio's look never
changes without the owner's approval.

Rules that hold in every repo:
- Never invent facts (dates, metrics, employers, titles, skills). Facts come from the knowledge
  base; a site-only fact needs the owner's confirmation. Ask instead of guessing.
- Unknown visibility is private. The phone number and birth year never appear in public output.
  Photos may be shown but not used for AI training or likeness generation.
- Only the owner modifies or approves anything. Being signed in to GitHub as the owner is the
  approval; agents never record approvals and never push to `main` of the knowledge base.
- Free tiers only, no databases: Git is the database and the audit trail.
- Zero console errors or warnings, `npm audit` at zero, every bug gets a regression test.
- Motion is Full by default; only an explicit Performance/Reduced setting reduces it.
- How things are built: `design-language/PRINCIPLES.md` (security, then truth, then a working
  product, then performance and motion; SVG first, no GIFs; loading screens measure real work;
  every resource released; GPU first with CPU fallback; work off the UI thread). New or
  existing repo, and ready-made agent prompts: `design-language/GUIDE.md`.
- Every website has a social card (Open Graph image made from SVG, `components/opengraph.md`).
- Dependencies: `.github/update-policy.json` + `maintenance.yml` (owner or the fleet button only).
- Funding: `.github/FUNDING.yml` is identical in every repo; the canonical copy is
  `design-language/templates/github/FUNDING.yml` (never edit a copy).
- Community health files (code of conduct, contributing guide, security policy, support, issue
  and pull request templates) come from the public `AvishakeAdhikary/.github` repository, which
  GitHub applies to every repo without its own; add one to a repo only to override it.
<!-- ecosystem:end -->

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
