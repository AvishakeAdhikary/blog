import assert from 'node:assert/strict';
import { test } from 'node:test';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkMath from 'remark-math';
import remarkRehype from 'remark-rehype';
import rehypeKatex from 'rehype-katex';
import rehypeStringify from 'rehype-stringify';
import { rehypeMathmlVariants, styledText } from '../../src/lib/rehype-mathml-variants.ts';

test('maps letters, digits and Letterlike holes', () => {
  assert.equal(styledText('R', 'double-struck'), 'ℝ');
  assert.equal(styledText('E', 'double-struck'), '𝔼');
  assert.equal(styledText('1', 'double-struck'), '𝟙');
  assert.equal(styledText('L', 'script'), 'ℒ');
  assert.equal(styledText('A', 'script'), '𝒜');
  assert.equal(styledText('g', 'fraktur'), '𝔤');
  assert.equal(styledText('x', 'bold'), '𝐱');
  assert.equal(styledText('h', 'italic'), 'ℎ');
});

test('leaves text it cannot map', () => {
  assert.equal(styledText('R', 'unknown-variant'), null);
  assert.equal(styledText('α', 'double-struck'), null);
  assert.equal(styledText('1', 'script'), null);
});

test('KaTeX MathML loses deprecated mathvariant attributes', async () => {
  const html = String(
    await unified()
      .use(remarkParse)
      .use(remarkMath)
      .use(remarkRehype)
      .use(rehypeKatex)
      .use(rehypeMathmlVariants)
      .use(rehypeStringify)
      .process('$\\mathbb{E}[x] \\in \\mathbb{R}, \\mathcal{L}, \\operatorname{softmax}$')
  );
  const variants = [...html.matchAll(/mathvariant="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(
    variants.filter((v) => v !== 'normal'),
    []
  );
  assert.match(html, /<mi>𝔼<\/mi>/);
  assert.match(html, /<mi>ℝ<\/mi>/);
  assert.match(html, /<mi>ℒ<\/mi>/);
});
