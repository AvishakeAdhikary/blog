import { mkdir, readdir, copyFile, stat } from 'node:fs/promises';
import { join, dirname } from 'node:path';

const root = process.cwd();

async function pathExists(p) {
  try {
    await stat(p);
    return true;
  } catch {
    return false;
  }
}

async function copyDir(src, dest) {
  await mkdir(dest, { recursive: true });
  const entries = await readdir(src, { withFileTypes: true });
  for (const entry of entries) {
    const s = join(src, entry.name);
    const d = join(dest, entry.name);
    if (entry.isDirectory()) {
      await copyDir(s, d);
    } else if (entry.isFile()) {
      await mkdir(dirname(d), { recursive: true });
      await copyFile(s, d);
    }
  }
}

async function copyPostAssets() {
  const postsDir = join(root, 'content', 'posts');
  if (!(await pathExists(postsDir))) return;
  const slugs = await readdir(postsDir, { withFileTypes: true });
  let count = 0;
  for (const entry of slugs) {
    if (!entry.isDirectory()) continue;
    const assetsSrc = join(postsDir, entry.name, 'assets');
    if (!(await pathExists(assetsSrc))) continue;
    const assetsDest = join(root, 'public', 'posts', entry.name, 'assets');
    await copyDir(assetsSrc, assetsDest);
    count += 1;
  }
  console.log(`[prebuild] copied assets for ${count} post(s)`);
}

// Deploys must ship working comments: the deploy workflow sets REQUIRE_GISCUS=1, so the build
// fails before it starts if Giscus is not configured (Discussions enabled, giscus app installed,
// GISCUS_CATEGORY_ID repository variable set). Other builds (local, maintenance) render no widget.
function requireGiscusForDeploy() {
  if (process.env.REQUIRE_GISCUS !== '1') return;
  const id = process.env.NEXT_PUBLIC_GISCUS_CATEGORY_ID || '';
  if (!/^DIC_[A-Za-z0-9_-]+$/.test(id)) {
    throw new Error(
      'NEXT_PUBLIC_GISCUS_CATEGORY_ID is missing or malformed (set the GISCUS_CATEGORY_ID repository variable)'
    );
  }
}

async function main() {
  requireGiscusForDeploy();
  await import('./build-search-index.mjs');
  await import('./build-rss.mjs');
  await import('./build-sitemap.mjs');
  // small delay so the imported scripts' top-level promises settle before we copy
  await new Promise((r) => setTimeout(r, 50));
  await copyPostAssets();
}

main().catch((e) => {
  console.error('[prebuild] failed:', e);
  process.exit(1);
});
