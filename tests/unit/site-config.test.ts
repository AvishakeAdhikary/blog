import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { readSiteConfig } from '../../scripts/read-site-config.mjs';
import { buildSiteConfig } from '../../scripts/site-config.mjs';
import { aboutDescription, authorIntro } from '../../src/lib/about.ts';

const person = {
  item: {
    id: 'person:test',
    name: { full: 'Test Person' },
    headline: 'Engineer',
    tagline: 'Builds things.',
    summary: 'Longer story.',
    focus: ['A', 'B'],
    profiles: { github: { url: 'https://github.com/t' }, x: { handle: 'tp', url: 'https://x.com/tp' }, site: { url: 'https://t.example' } },
  },
};
const site = { title: 't', description: 'd', siteUrl: 'https://t.example/blog', locale: 'en', navLinks: [], social: { rss: '/feed.xml' } };

test('the author comes from the knowledge base, editorial settings from site.json', () => {
  const c = buildSiteConfig(site, person);
  assert.equal(c.author, 'Test Person');
  assert.equal(c.authorUrl, 'https://t.example');
  assert.equal(c.twitter, '@tp');
  assert.deepEqual(c.authorFocus, ['A', 'B']);
  assert.equal(c.social.github, 'https://github.com/t');
  assert.equal(c.social.rss, '/feed.xml');
  assert.equal(c.title, 't');
});

test('fails the build without knowledge, and refuses author facts in site.json', () => {
  assert.throws(() => buildSiteConfig(site, undefined), /knowledge: v1\/person.json is missing/);
  assert.throws(() => buildSiteConfig({ ...site, author: 'Someone' }, person), /comes from the knowledge base/);
});

test('the About introduction says only what the knowledge base says', () => {
  const c = buildSiteConfig(site, person);
  const intro = authorIntro(c);
  assert.equal(intro.split('\n')[0], "I'm **Test Person**, Engineer. Builds things.");
  assert.ok(intro.includes('Longer story.'));
  assert.ok(intro.includes('[X](https://x.com/tp)'));
  assert.equal(aboutDescription(c), 'About Test Person, Engineer. Builds things.');
});

test('the real config uses the published X handle and about.md carries no author claims', () => {
  const real = readSiteConfig();
  const exported = JSON.parse(readFileSync('content/knowledge/v1/person.json', 'utf8')).item;
  assert.equal(real.twitter, `@${exported.profiles.x.handle}`);
  const about = readFileSync('content/about.md', 'utf8');
  for (const claim of ['custom CUDA kernels', 'pretraining runs', 'RLHF', 'flow matching', 'Next.js 15']) assert.ok(!about.includes(claim), claim);
});
