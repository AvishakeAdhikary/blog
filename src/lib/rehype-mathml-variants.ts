import type { Element, Root, Text } from 'hast';
import { visit } from 'unist-util-visit';

/**
 * MathML Core drops the `mathvariant` attribute (except "normal" on single-letter <mi>):
 * Firefox warns on every page that uses \mathbb, \mathcal, \mathfrak and friends. The
 * replacement the spec recommends is the actual Unicode character, e.g. "R" with
 * mathvariant="double-struck" becomes "ℝ" (U+211D). KaTeX's visible HTML rendering is
 * untouched; only the accessible MathML twin changes.
 */

type Start = { upper: number; lower?: number; digit?: number };

// First code point of each styled alphabet in Mathematical Alphanumeric Symbols.
const STARTS: Record<string, Start> = {
  bold: { upper: 0x1d400, lower: 0x1d41a, digit: 0x1d7ce },
  italic: { upper: 0x1d434, lower: 0x1d44e },
  'bold-italic': { upper: 0x1d468, lower: 0x1d482 },
  script: { upper: 0x1d49c, lower: 0x1d4b6 },
  'bold-script': { upper: 0x1d4d0, lower: 0x1d4ea },
  fraktur: { upper: 0x1d504, lower: 0x1d51e },
  'double-struck': { upper: 0x1d538, lower: 0x1d552, digit: 0x1d7d8 },
  'bold-fraktur': { upper: 0x1d56c, lower: 0x1d586 },
  'sans-serif': { upper: 0x1d5a0, lower: 0x1d5ba, digit: 0x1d7e2 },
  'bold-sans-serif': { upper: 0x1d5d4, lower: 0x1d5ee, digit: 0x1d7ec },
  'sans-serif-italic': { upper: 0x1d608, lower: 0x1d622 },
  'sans-serif-bold-italic': { upper: 0x1d63c, lower: 0x1d656 },
  monospace: { upper: 0x1d670, lower: 0x1d68a, digit: 0x1d7f6 }
};

// Letters that were encoded earlier (Letterlike Symbols); their slots in the block are empty.
const HOLES: Record<string, Record<string, string>> = {
  italic: { h: 'ℎ' },
  script: {
    B: 'ℬ',
    E: 'ℰ',
    F: 'ℱ',
    H: 'ℋ',
    I: 'ℐ',
    L: 'ℒ',
    M: 'ℳ',
    R: 'ℛ',
    e: 'ℯ',
    g: 'ℊ',
    o: 'ℴ'
  },
  fraktur: { C: 'ℭ', H: 'ℌ', I: 'ℑ', R: 'ℜ', Z: 'ℨ' },
  'double-struck': { C: 'ℂ', H: 'ℍ', N: 'ℕ', P: 'ℙ', Q: 'ℚ', R: 'ℝ', Z: 'ℤ' }
};

/** The styled form of `text`, or null when some character has none. */
export function styledText(text: string, variant: string): string | null {
  const start = STARTS[variant];
  if (!start) return null;
  let out = '';
  for (const ch of text) {
    const hole = HOLES[variant]?.[ch];
    if (hole) out += hole;
    else if (ch >= 'A' && ch <= 'Z')
      out += String.fromCodePoint(start.upper + ch.charCodeAt(0) - 65);
    else if (ch >= 'a' && ch <= 'z' && start.lower !== undefined)
      out += String.fromCodePoint(start.lower + ch.charCodeAt(0) - 97);
    else if (ch >= '0' && ch <= '9' && start.digit !== undefined)
      out += String.fromCodePoint(start.digit + ch.charCodeAt(0) - 48);
    else return null;
  }
  return out;
}

const TOKENS = new Set(['mi', 'mn', 'mtext']);

export function rehypeMathmlVariants() {
  return (tree: Root) => {
    visit(tree, 'element', (node: Element) => {
      if (!TOKENS.has(node.tagName)) return;
      const variant = node.properties?.mathVariant ?? node.properties?.mathvariant;
      if (typeof variant !== 'string' || variant === 'normal') return;
      const only = node.children.length === 1 ? node.children[0] : undefined;
      if (!only || only.type !== 'text') return;
      const styled = styledText((only as Text).value, variant);
      if (styled === null) return;
      (only as Text).value = styled;
      delete node.properties.mathVariant;
      delete node.properties.mathvariant;
    });
  };
}
