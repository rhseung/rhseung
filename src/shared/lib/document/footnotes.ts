import type { Element, ElementContent, Root } from 'hast';

const notePrefix = '#user-content-fn-';

function isElement(node: ElementContent | Root['children'][number]): node is Element {
  return node.type === 'element';
}

function withoutBackrefs(nodes: ElementContent[]): ElementContent[] {
  return nodes.flatMap((node): ElementContent[] => {
    if (!isElement(node)) {
      return [node];
    }
    if (node.properties['dataFootnoteBackref'] !== undefined) {
      return [];
    }
    const children = withoutBackrefs(node.children);
    const last = children.at(-1);
    if (last?.type === 'text' && node.tagName === 'p') {
      children[children.length - 1] = { ...last, value: last.value.trimEnd() };
    }
    return [{ ...node, children }];
  });
}

export function footnoteNotes(tree: Root) {
  const notes = new Map<string, Root>();
  for (const section of tree.children) {
    if (!isElement(section) || section.properties['dataFootnotes'] === undefined) {
      continue;
    }
    for (const list of section.children) {
      if (!isElement(list) || list.tagName !== 'ol') {
        continue;
      }
      for (const item of list.children) {
        const id = isElement(item) ? item.properties['id'] : undefined;
        if (isElement(item) && typeof id === 'string') {
          notes.set(`#${id}`, { children: withoutBackrefs(item.children), type: 'root' });
        }
      }
    }
  }
  return notes;
}

export function isFootnoteHref(href: string | undefined) {
  return href?.startsWith(notePrefix) ?? false;
}
