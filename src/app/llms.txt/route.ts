import fs from 'node:fs';
import path from 'node:path';
import { siteConfig } from '@/lib/site';
import { getAllPostSummaries, getAllTags } from '@/lib/posts';

export const dynamic = 'force-static';

// The author's brief, written by the knowledge base's publish step (approved public facts only).
const BRIEF = path.join(process.cwd(), 'content/knowledge/v1/llms/person.md');

/**
 * Plain-text guide for AI assistants (https://llmstxt.org): what this blog is, every post with its
 * summary, and the author brief from the knowledge base. Nothing about the author is written here.
 */
export async function GET() {
  if (!fs.existsSync(BRIEF)) throw new Error('knowledge: v1/llms/person.md is missing (run npm run knowledge)');
  const site = siteConfig.siteUrl.replace(/\/$/, '');
  const posts = await getAllPostSummaries();
  const tags = await getAllTags();
  const lines = [
    `# ${siteConfig.title}`,
    '',
    `> ${siteConfig.description}`,
    '',
    `A blog by ${siteConfig.author} (${siteConfig.authorUrl}). Posts are original writing; quote with a link to the post.`,
    '',
    '## Posts',
    '',
    ...(posts.length
      ? posts.map((p) => `- [${p.title}](${site}/posts/${p.slug}/) (${p.date.slice(0, 10)}): ${p.description || p.excerpt}`)
      : ['- No posts yet.']),
    '',
    '## Pages',
    '',
    `- [All posts](${site}/posts/)`,
    `- [Tags](${site}/tags/)${tags.length ? `: ${tags.map((t) => t.tag).join(', ')}` : ''}`,
    `- [About the author](${site}/about/)`,
    `- [RSS feed](${site}/feed.xml)`,
    `- [Sitemap](${site}/sitemap.xml)`,
    '',
    '## About the author',
    '',
    // The brief's own title line is replaced by the section heading above.
    fs.readFileSync(BRIEF, 'utf8').trimEnd().replace(/^# [^\n]*\n+/, '').replace(/^(#+) /gm, '#$1 '),
    '',
  ];
  return new Response(lines.join('\n'), { headers: { 'content-type': 'text/plain; charset=utf-8' } });
}
