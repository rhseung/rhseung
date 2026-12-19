import type { Element, ElementContent, Root, RootContent } from 'hast';
import { fromHtml } from 'hast-util-from-html';
import { toString } from 'hast-util-to-string';
import temml from 'temml';
import { visit } from 'unist-util-visit';

function classes(node: Element) {
  const value = node.properties['className'];
  return Array.isArray(value) ? value.map(String) : [];
}

function isContent(node: RootContent): node is ElementContent {
  return node.type === 'element' || node.type === 'text' || node.type === 'comment';
}

function render(tex: string, displayMode: boolean): ElementContent[] {
  const html = temml.renderToString(tex, { displayMode, throwOnError: false });
  return fromHtml(html, { fragment: true }).children.filter(isContent);
}

export function rehypeMath() {
  return (tree: Root) => {
    visit(tree, 'element', (node, index, parent) => {
      if (!parent || index === undefined) {
        return;
      }
      const [inner] = node.children;
      if (
        node.tagName === 'pre' &&
        inner?.type === 'element' &&
        classes(inner).includes('math-display')
      ) {
        parent.children[index] = {
          children: render(toString(inner), true),
          properties: { dataEquation: '' },
          tagName: 'div',
          type: 'element',
        };
        return;
      }
      if (node.tagName === 'code' && classes(node).includes('math-inline')) {
        parent.children.splice(index, 1, ...render(toString(node), false));
      }
    });
  };
}
