import type { Element, Root as HastRoot } from 'hast';
import { toString } from 'hast-util-to-string';
import { visit } from 'unist-util-visit';

function isCheckbox(node: Element['children'][number]): node is Element {
  return node.type === 'element' && node.tagName === 'input';
}

export function rehypeTablesAndTasks() {
  return (tree: HastRoot) => {
    visit(tree, 'element', (node, index, parent) => {
      if (node.tagName === 'table' && parent && index !== undefined) {
        parent.children[index] = {
          children: [node],
          properties: { dataTable: '' },
          tagName: 'div',
          type: 'element',
        };
        return;
      }
      if (node.tagName !== 'li') {
        return;
      }
      const [first] = node.children.filter((child) => child.type === 'element');
      const box = first?.type === 'element' ? first.children.find(isCheckbox) : undefined;
      if (box) {
        box.properties['ariaLabel'] = toString(node).trim();
      }
    });
  };
}
