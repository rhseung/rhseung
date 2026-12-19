import type { Element, Root, RootContent } from 'hast';
import { toString } from 'hast-util-to-string';

export interface Mention {
  context: string;
  slug: string;
}

const blocks = new Set(['blockquote', 'li', 'p', 'td', 'th']);
const radius = 14;

export function snippet(text: string, link: string) {
  const start = text.indexOf(link);
  if (start < 0) {
    return text;
  }
  const end = start + link.length;
  const from = Math.max(0, start - radius);
  const to = Math.min(text.length, end + radius);
  return `${from > 0 ? '… ' : ''}${text.slice(from, to).trim()}${to < text.length ? ' …' : ''}`;
}

function plainWithLinks(node: RootContent | Root): string {
  if (node.type === 'text') {
    return node.value;
  }
  if (node.type === 'element' && node.tagName === 'md-wikilink') {
    return `[[${toString(node)}]]`;
  }
  return node.type === 'element' || node.type === 'root'
    ? node.children.map(plainWithLinks).join('')
    : '';
}

export function noteMentions(tree: Root) {
  const mentions: Mention[] = [];
  const walk = (node: RootContent | Root, block: Element | undefined) => {
    if (node.type === 'element') {
      const slug = node.properties['slug'];
      if (
        node.tagName === 'md-wikilink' &&
        typeof slug === 'string' &&
        !node.properties['missing']
      ) {
        mentions.push({
          context: snippet(plainWithLinks(block ?? node).trim(), `[[${toString(node)}]]`),
          slug,
        });
        return;
      }
      const next = blocks.has(node.tagName) ? node : block;
      for (const child of node.children) {
        walk(child, next);
      }
      return;
    }
    if (node.type === 'root') {
      for (const child of node.children) {
        walk(child, block);
      }
    }
  };
  walk(tree, undefined);
  return mentions;
}

export interface Backlink {
  context: string;
  slug: string;
  title: string;
}

export function collectBacklinks(notes: { mentions: Mention[]; slug: string; title: string }[]) {
  const backlinks = new Map<string, Backlink[]>();
  for (const note of notes) {
    const seen = new Set<string>();
    for (const { context, slug } of note.mentions) {
      if (slug === note.slug || seen.has(slug)) {
        continue;
      }
      seen.add(slug);
      backlinks.set(slug, [
        ...(backlinks.get(slug) ?? []),
        { context, slug: note.slug, title: note.title },
      ]);
    }
  }
  return backlinks;
}
