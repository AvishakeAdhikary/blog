import siteJson from '../../content/site.json' with { type: 'json' };
import person from '../../content/knowledge/v1/person.json' with { type: 'json' };
import { buildSiteConfig } from '../../scripts/site-config.mjs';
import type { SiteConfig } from './types';

/** Editorial settings (content/site.json) + the author from the knowledge base. */
export const siteConfig: SiteConfig = buildSiteConfig(siteJson, person);

export const basePath: string = process.env.NEXT_PUBLIC_BASE_PATH || '';

export function withBasePath(path: string): string {
  if (!path) return basePath || '/';
  if (/^https?:\/\//i.test(path)) return path;
  const normalized = path.startsWith('/') ? path : `/${path}`;
  if (!basePath) return normalized;
  if (normalized.startsWith(basePath + '/') || normalized === basePath) return normalized;
  return `${basePath}${normalized}`;
}
