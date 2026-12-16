import type { Element, ElementContent, Properties } from 'hast';
import type { Paragraph, Root } from 'mdast';
import type { Directives } from 'mdast-util-directive';
import { visit } from 'unist-util-visit';

export const calloutTones = ['note', 'tip', 'important', 'warning', 'caution'] as const;

type Attributes = Directives['attributes'];

function attribute(attributes: Attributes, name: string) {
  return attributes?.[name] ?? undefined;
}

function element(node: Directives, tagName: string, properties: Properties = {}) {
  node.data = { ...node.data, hName: tagName, hProperties: properties };
}

function label(text: string, tagName: string): Paragraph {
  return {
    children: [{ type: 'text', value: text }],
    data: { hName: tagName },
    type: 'paragraph',
  };
}

function statValue(value: string): ElementContent[] {
  const match = /^([\d.,]+)(.*)$/.exec(value);
  if (!match?.[1]) {
    return [{ type: 'text', value }];
  }
  const unit = match[2];
  const small: Element = {
    children: [{ type: 'text', value: unit ?? '' }],
    properties: {},
    tagName: 'small',
    type: 'element',
  };
  return unit ? [{ type: 'text', value: match[1] }, small] : [{ type: 'text', value: match[1] }];
}

function keepAsText(node: Directives) {
  if (node.type === 'textDirective') {
    const hasLabel = node.children.length > 0;
    node.children = [
      { type: 'text', value: `:${node.name}${hasLabel ? '[' : ''}` },
      ...node.children,
      ...(hasLabel ? [{ type: 'text' as const, value: ']' }] : []),
    ];
    node.data = { ...node.data, hName: 'span' };
    return;
  }
  const marker = node.type === 'leafDirective' ? '::' : ':::';
  node.data = { ...node.data, hName: 'div' };
  if (node.type === 'leafDirective') {
    node.children = [{ type: 'text', value: marker + node.name }, ...node.children];
  } else {
    node.children = [
      { children: [{ type: 'text', value: marker + node.name }], type: 'paragraph' },
      ...node.children,
    ];
  }
}

const inline = new Set(['abbr', 'kbd', 'mark', 'sub', 'sup']);

function transform(node: Directives) {
  const attributes = node.attributes;
  switch (node.name) {
    case 'callout': {
      const tone = attribute(attributes, 'tone');
      element(node, 'md-callout', {
        title: attribute(attributes, 'title'),
        tone: calloutTones.find((value) => value === tone) ?? 'note',
      });
      return true;
    }
    case 'details': {
      element(node, 'md-details', { summary: attribute(attributes, 'summary') ?? '' });
      return true;
    }
    case 'figure': {
      element(node, 'figure');
      const caption = attribute(attributes, 'caption');
      if (caption && node.type === 'containerDirective') {
        node.children.push(label(caption, 'figcaption'));
      }
      return true;
    }
    case 'keys': {
      const keys = node.children
        .map((child) => (child.type === 'text' ? child.value : ''))
        .join('');
      element(node, 'md-keys', { keys, os: attribute(attributes, 'os') });
      node.children = [];
      return true;
    }
    case 'stat': {
      element(node, 'div', { dataStat: '' });
      node.data = {
        ...node.data,
        hChildren: [
          {
            children: statValue(attribute(attributes, 'value') ?? ''),
            properties: {},
            tagName: 'b',
            type: 'element',
          },
          {
            children: [{ type: 'text', value: attribute(attributes, 'label') ?? '' }],
            properties: {},
            tagName: 'span',
            type: 'element',
          },
        ],
      };
      return true;
    }
    case 'stats': {
      element(node, 'div', { dataStats: '' });
      return true;
    }
    case 'step': {
      element(node, 'li');
      if (node.type === 'containerDirective') {
        node.children.unshift(label(attribute(attributes, 'title') ?? '', 'b'));
      }
      return true;
    }
    case 'steps': {
      element(node, 'ol', { dataSteps: '' });
      return true;
    }
    default: {
      if (node.type === 'textDirective' && inline.has(node.name)) {
        element(
          node,
          node.name,
          node.name === 'abbr' ? { title: attribute(attributes, 'title') } : {},
        );
        return true;
      }
      return false;
    }
  }
}

export function remarkSiteDirectives() {
  return (tree: Root) => {
    visit(tree, (node) => {
      if (
        (node.type === 'containerDirective' ||
          node.type === 'leafDirective' ||
          node.type === 'textDirective') &&
        !transform(node)
      ) {
        keepAsText(node);
      }
    });
  };
}
