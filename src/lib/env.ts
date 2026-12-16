export const isDev = process.env.NODE_ENV !== 'production';
export const isProd = process.env.NODE_ENV === 'production';

/**
 * Giscus comments and reactions, stored in this repository's GitHub Discussions
 * ("General" category, where the owner set giscus up).
 * The category id exists only once Discussions is enabled, so it comes from the
 * GISCUS_CATEGORY_ID repository variable; deploy builds refuse to run without it
 * (REQUIRE_GISCUS in scripts/prebuild.mjs), other builds simply render no comment widget.
 */
export const giscus = {
  repo: 'AvishakeAdhikary/blog',
  repoId: 'R_kgDOM_jeTA',
  category: 'General',
  categoryId: process.env.NEXT_PUBLIC_GISCUS_CATEGORY_ID || ''
} as const;

export function giscusEnabled(): boolean {
  return /^DIC_[A-Za-z0-9_-]+$/.test(giscus.categoryId);
}
