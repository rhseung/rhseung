import type { Link, PhrasingContent, Root, Text } from 'mdast';
import { SKIP, visit } from 'unist-util-visit';

const pattern = /\[\[([^\]\n]+)\]\]/g;

export type NoteTitles = ReadonlyMap<string, string>;

function wikilink(slug: string, notes: NoteTitles): Link {
  const title = notes.get(slug);
  return {
    children: [{ type: 'text', value: title ?? slug }],
    data: {
      hName: 'md-wikilink',
      hProperties: { missing: title === undefined, slug },
    },
    type: 'link',
    url: `/notes/${slug}`,
  };
}

function split(node: Text, notes: NoteTitles) {
  const parts: PhrasingContent[] = [];
  let last = 0;
  for (const match of node.value.matchAll(pattern)) {
    const [whole, target = ''] = match;
    if (match.index > last) {
      parts.push({ type: 'text', value: node.value.slice(last, match.index) });
    }
    parts.push(wikilink(target.trim(), notes));
    last = match.index + whole.length;
  }
  if (last < node.value.length) {
    parts.push({ type: 'text', value: node.value.slice(last) });
  }
  return parts;
}

export function remarkWikilinks({ notes }: { notes: NoteTitles }) {
  return (tree: Root) => {
    visit(tree, 'text', (node, index, parent) => {
      if (!parent || index === undefined || !node.value.includes('[[')) {
        return undefined;
      }
      const parts = split(node, notes);
      parent.children.splice(index, 1, ...parts);
      return [SKIP, index + parts.length];
    });
  };
}
