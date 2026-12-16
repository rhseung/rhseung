import type { Root } from 'hast';
import { toString } from 'hast-util-to-string';
import { visit } from 'unist-util-visit';

export interface Heading {
  depth: 2 | 3;
  id: string;
  text: string;
}

export function outline(tree: Root) {
  const headings: Heading[] = [];
  visit(tree, 'element', (node) => {
    const id = node.properties['id'];
    if ((node.tagName === 'h2' || node.tagName === 'h3') && typeof id === 'string') {
      if (id === 'footnote-label') {
        return;
      }
      headings.push({ depth: node.tagName === 'h2' ? 2 : 3, id, text: toString(node) });
    }
  });
  return headings;
}

const fence = /^ *(`{3,}|~{3,})[^\n]*\n[\s\S]*?^ *\1[ \t]*$/gm;

export function readingMinutes(source: string) {
  const prose = source
    .replaceAll(fence, (block) => ' '.repeat(Math.round(block.length / 4)))
    .replaceAll(/\]\([^)]*\)/g, ']')
    .replaceAll(/\s+/g, '');
  return Math.max(1, Math.round(prose.length / 500));
}
