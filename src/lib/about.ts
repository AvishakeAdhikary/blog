import type { SiteConfig } from './types';

/**
 * The About page's introduction, written only from the knowledge base export (name, headline,
 * tagline, summary, public profiles). The rest of the page is content/about.md.
 */
export function authorIntro(site: SiteConfig): string {
  const lines = [`I'm **${site.author}**${site.authorHeadline ? `, ${site.authorHeadline}` : ''}.${site.authorTagline ? ` ${site.authorTagline}` : ''}`];
  if (site.authorSummary) lines.push('', site.authorSummary);
  const links = (
    [
      ['portfolio', site.social.site],
      ['GitHub', site.social.github],
      ['LinkedIn', site.social.linkedin],
      ['Google Scholar', site.social.scholar],
      ['X', site.social.x],
    ] as const
  )
    .filter(([, url]) => !!url)
    .map(([label, url]) => `[${label}](${url})`);
  if (links.length) lines.push('', `Elsewhere: ${links.join(' · ')}.`);
  return lines.join('\n');
}

export function aboutDescription(site: SiteConfig): string {
  return `About ${site.author}${site.authorHeadline ? `, ${site.authorHeadline}` : ''}.${site.authorTagline ? ` ${site.authorTagline}` : ''}`;
}
