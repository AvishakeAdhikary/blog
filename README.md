<p align="center"><img src=".github/banner.svg" alt="monolog: Research notes on machine learning, AI systems, and the mathematics that make them work." width="100%"></p>

# monolog

A minimal, monospace-themed blog built with Next.js 16, React 19, TypeScript, and Tailwind CSS 4. Statically exported and ready for GitHub Pages.

## Stack

- Next.js 16 (App Router, `output: 'export'`)
- React 19
- TypeScript
- Tailwind CSS + `@tailwindcss/typography`
- Markdown via `unified` / `remark` / `rehype` (GFM, math via KaTeX, syntax highlighting via `rehype-pretty-code` / Shiki)
- JetBrains Mono via `next/font/google`
- Giscus (GitHub Discussions) for comments and reactions
- Mermaid diagrams (loaded when a diagram nears the viewport), text-to-speech per heading

## Quick Start

```bash
npm install
npm run dev
# build static site, then test it
npm run build
npm test
```

After build, the static site is in `out/`; `npm start` serves it like GitHub Pages.

## Authoring Posts

Posts live in `content/posts/<slug>/index.md`. Frontmatter schema:

```yaml
---
title: "My Post"
description: "A short description."
date: "2026-01-10"
updated: "2026-01-12"  # optional
tags: ["typescript", "next"]
draft: false           # optional
cover: "./assets/cover.svg"  # optional, relative to post folder
---
```

Assets go inside `content/posts/<slug>/assets/`. They are copied to `public/posts/<slug>/assets/` at prebuild time.

## Editing

Write Markdown under `content/posts/`, or use the owner's knowledge dashboard, which commits posts here in the same format.

## Theming

CSS custom properties drive the palette. Dark is the default. Light mode is toggled by setting `data-theme="light"` on `<html>`. The `ThemeToggle` persists choice to `localStorage`.

## Deploy to GitHub Pages

A workflow at `.github/workflows/deploy.yml` lints, type-checks, tests, builds and then publishes to Pages; any failing gate stops the deploy. It auto-derives `basePath` from the repo name. For the canonical site at `https://avishakeadhikary.github.io/blog`, the repo should be named `blog`.

## Giscus

Comments live in this repository's GitHub Discussions, in the **General** category. The setup:

- Discussions are enabled (done).
- The repository variable `GISCUS_CATEGORY_ID` is set to General's id, `DIC_kwDOM_jeTM4DNkUd`
  (done; to read it again: `gh api graphql -f query='{repository(owner:"AvishakeAdhikary",name:"blog"){discussionCategories(first:20){nodes{id name}}}}'`).
- The [giscus app](https://github.com/apps/giscus) must be installed on this repository: open the
  link, choose **Install**, select only `blog`. A GitHub App can only be installed from the
  browser, not with `gh`.

Deploys fail until the variable is set; local builds simply show no comment widget.

## License

MIT — see `LICENSE`.
