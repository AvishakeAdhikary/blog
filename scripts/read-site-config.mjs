import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildSiteConfig } from './site-config.mjs';

/** The site config for build scripts, read from content/site.json and the knowledge export. */
export function readSiteConfig(root = process.cwd()) {
  const read = (rel) => JSON.parse(readFileSync(join(root, rel), 'utf8'));
  return buildSiteConfig(read('content/site.json'), read('content/knowledge/v1/person.json'));
}
