// The blog's configuration: editorial settings from content/site.json plus the author's
// identity from the knowledge base export (content/knowledge, fetched by `npm run knowledge`).
// Used by the app (src/lib/site.ts) and the build scripts (RSS, sitemap), so they always agree.
// Pure (no Node APIs): it is bundled into client components too. Build scripts read the files
// with ./read-site-config.mjs.

export function buildSiteConfig(site, personExport) {
  const person = personExport?.item;
  if (!person?.name?.full) throw new Error('knowledge: v1/person.json is missing from the public export (run npm run knowledge)');
  const p = person.profiles ?? {};
  for (const key of ['author', 'authorUrl', 'twitter']) {
    if (key in site) throw new Error(`content/site.json: "${key}" comes from the knowledge base; remove it`);
  }
  return {
    ...site,
    author: person.name.full,
    authorUrl: p.site?.url ?? p.github?.url,
    authorHeadline: person.headline ?? null,
    authorTagline: person.tagline ?? null,
    authorSummary: person.summary ?? null,
    authorFocus: Array.isArray(person.focus) ? person.focus : [],
    twitter: p.x?.handle ? `@${p.x.handle}` : undefined,
    social: {
      github: p.github?.url,
      linkedin: p.linkedin?.url,
      scholar: p.scholar?.url,
      x: p.x?.url,
      site: p.site?.url,
      ...site.social,
    },
  };
}

