import type { JSONContent } from '@tiptap/core';
import type {
  BlockContent,
  DefinitionContent,
  ImageReference,
  LinkReference,
  PhrasingContent,
  Root,
  RootContent,
} from 'mdast';
import type { Directives } from 'mdast-util-directive';
import remarkDirective from 'remark-directive';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import remarkParse from 'remark-parse';
import { unified } from 'unified';
import { visit } from 'unist-util-visit';

type Mark = NonNullable<JSONContent['marks']>[number];
type Block = BlockContent | DefinitionContent | RootContent;

const parser = unified().use(remarkParse).use(remarkGfm).use(remarkMath).use(remarkDirective);

const markOfDirective = new Map<string, string>([
  ['abbr', 'abbr'],
  ['kbd', 'kbd'],
  ['mark', 'highlight'],
  ['sub', 'subscript'],
  ['sup', 'superscript'],
]);

function attribute(node: Directives, name: string) {
  return node.attributes?.[name] ?? '';
}

function plain(nodes: readonly PhrasingContent[]): string {
  return nodes
    .map((node) => {
      if (node.type === 'text' || node.type === 'inlineCode') {
        return node.value;
      }
      return 'children' in node ? plain(node.children) : '';
    })
    .join('');
}

interface Definition {
  title: null | string;
  url: string;
}

class Converter {
  private readonly definitions = new Map<string, Definition>();

  constructor(
    private readonly source: string,
    tree: Root,
  ) {
    visit(tree, 'definition', (node) => {
      if (!this.definitions.has(node.identifier)) {
        this.definitions.set(node.identifier, { title: node.title ?? null, url: node.url });
      }
    });
  }

  blocks(nodes: readonly Block[]): JSONContent[] {
    return nodes.flatMap((node) => this.block(node));
  }

  private block(node: Block): JSONContent[] {
    switch (node.type) {
      case 'blockquote': {
        return [{ content: this.ensure(this.blocks(node.children)), type: 'blockquote' }];
      }
      case 'code': {
        const file = /title=(?:"([^"]*)"|'([^']*)'|(\S+))/.exec(node.meta ?? '');
        return [
          {
            attrs: {
              file: file ? (file[1] ?? file[2] ?? file[3] ?? '') : '',
              language: node.lang ?? null,
            },
            content: node.value ? [{ text: node.value, type: 'text' }] : [],
            type: 'codeBlock',
          },
        ];
      }
      case 'containerDirective':
      case 'leafDirective': {
        return this.directive(node);
      }
      case 'footnoteDefinition': {
        return [
          {
            attrs: { label: node.label ?? node.identifier },
            content: this.blocks(node.children).filter((child) => child.type === 'paragraph'),
            type: 'footnoteDefinition',
          },
        ];
      }
      case 'heading': {
        return [
          { attrs: { level: node.depth }, content: this.inlines(node.children), type: 'heading' },
        ];
      }
      case 'list': {
        const tasks = node.children.some((item) => typeof item.checked === 'boolean');
        return [
          {
            ...(node.ordered ? { attrs: { start: node.start ?? 1 } } : null),
            content: node.children.map((item) => ({
              ...(tasks ? { attrs: { checked: item.checked === true } } : null),
              content: this.ensure(this.blocks(item.children)),
              type: tasks ? 'taskItem' : 'listItem',
            })),
            type: tasks ? 'taskList' : node.ordered ? 'orderedList' : 'bulletList',
          },
        ];
      }
      case 'math': {
        return [{ attrs: { tex: node.value }, type: 'mathBlock' }];
      }
      case 'paragraph': {
        return [{ content: this.inlines(node.children), type: 'paragraph' }];
      }
      case 'table': {
        return [
          {
            content: node.children.map((row, index) => ({
              content: row.children.map((cell, column) => ({
                attrs: { align: node.align?.[column] ?? null },
                content: [{ content: this.inlines(cell.children), type: 'paragraph' }],
                type: index === 0 ? 'tableHeader' : 'tableCell',
              })),
              type: 'tableRow',
            })),
            type: 'table',
          },
        ];
      }
      case 'thematicBreak': {
        return [{ type: 'horizontalRule' }];
      }
      default: {
        return [];
      }
    }
  }

  private directive(node: Directives): JSONContent[] {
    const children = 'children' in node ? node.children : [];
    switch (node.name) {
      case 'callout': {
        return [
          {
            attrs: {
              title: attribute(node, 'title') || null,
              tone: attribute(node, 'tone') || 'note',
            },
            content: this.ensure(this.blocks(children)),
            type: 'callout',
          },
        ];
      }
      case 'details': {
        return [
          {
            content: [
              {
                content: [{ text: attribute(node, 'summary') || ' ', type: 'text' }],
                type: 'detailsSummary',
              },
              { content: this.ensure(this.blocks(children)), type: 'detailsContent' },
            ],
            type: 'details',
          },
        ];
      }
      case 'figure': {
        return [
          {
            attrs: { align: 'center', caption: attribute(node, 'caption') || null },
            content: this.ensure(this.blocks(children)),
            type: 'figure',
          },
        ];
      }
      case 'stats': {
        return [
          {
            content: (children as Block[]).flatMap((child) =>
              child.type === 'leafDirective' && child.name === 'stat'
                ? [
                    {
                      attrs: { label: attribute(child, 'label'), value: attribute(child, 'value') },
                      type: 'stat',
                    },
                  ]
                : [],
            ),
            type: 'stats',
          },
        ];
      }
      case 'steps': {
        return [
          {
            content: (children as Block[]).flatMap((child) =>
              child.type === 'containerDirective' && child.name === 'step'
                ? [
                    {
                      attrs: { title: attribute(child, 'title') },
                      content: this.ensure(this.blocks(child.children)),
                      type: 'step',
                    },
                  ]
                : [],
            ),
            type: 'steps',
          },
        ];
      }
      default: {
        return [{ content: [{ text: this.raw(node), type: 'text' }], type: 'paragraph' }];
      }
    }
  }

  private ensure(content: JSONContent[]) {
    return content.length > 0 ? content : [{ type: 'paragraph' }];
  }

  private inline(node: PhrasingContent, marks: Mark[]): JSONContent[] {
    const marked = (content: JSONContent) => (marks.length > 0 ? { ...content, marks } : content);
    switch (node.type) {
      case 'break': {
        return [marked({ type: 'hardBreak' })];
      }
      case 'delete': {
        return this.inlines(node.children, [...marks, { type: 'strike' }]);
      }
      case 'emphasis': {
        return this.inlines(node.children, [...marks, { type: 'italic' }]);
      }
      case 'footnoteReference': {
        return [
          marked({ attrs: { label: node.label ?? node.identifier }, type: 'footnoteReference' }),
        ];
      }
      case 'image': {
        return [
          marked({
            attrs: { alt: node.alt ?? '', src: node.url, title: node.title ?? null },
            type: 'image',
          }),
        ];
      }
      case 'imageReference': {
        const definition = this.definitions.get(node.identifier);
        return definition
          ? [
              marked({
                attrs: { alt: node.alt ?? '', src: definition.url, title: definition.title },
                type: 'image',
              }),
            ]
          : [marked({ text: this.raw(node), type: 'text' })];
      }
      case 'inlineCode': {
        return [{ marks: [...marks, { type: 'code' }], text: node.value, type: 'text' }];
      }
      case 'inlineMath': {
        return [marked({ attrs: { tex: node.value }, type: 'mathInline' })];
      }
      case 'link': {
        return this.inlines(node.children, [
          ...marks,
          { attrs: { href: node.url, title: node.title ?? null }, type: 'link' },
        ]);
      }
      case 'linkReference': {
        const definition = this.definitions.get(node.identifier);
        return definition
          ? this.inlines(node.children, [
              ...marks,
              { attrs: { href: definition.url, title: definition.title }, type: 'link' },
            ])
          : [marked({ text: this.raw(node), type: 'text' })];
      }
      case 'strong': {
        return this.inlines(node.children, [...marks, { type: 'bold' }]);
      }
      case 'text': {
        const value = node.value.replaceAll('\n', ' ');
        return value ? [marked({ text: value, type: 'text' })] : [];
      }
      case 'textDirective': {
        if (node.name === 'keys') {
          return [
            marked({
              attrs: { keys: plain(node.children), os: attribute(node, 'os') },
              type: 'keys',
            }),
          ];
        }
        const type = markOfDirective.get(node.name);
        if (type) {
          const attrs = type === 'abbr' ? { title: attribute(node, 'title') || null } : undefined;
          return this.inlines(node.children, [...marks, attrs ? { attrs, type } : { type }]);
        }
        return [marked({ text: this.raw(node), type: 'text' })];
      }
      default: {
        return [];
      }
    }
  }

  inlines(nodes: readonly PhrasingContent[], marks: Mark[] = []): JSONContent[] {
    return nodes.flatMap((node) => this.inline(node, marks));
  }

  private raw(node: Directives | ImageReference | LinkReference) {
    const start = node.position?.start.offset;
    const end = node.position?.end.offset;
    return start === undefined || end === undefined ? '' : this.source.slice(start, end);
  }
}

export function markdownToDocument(source: string): JSONContent {
  const tree: Root = parser.parse(source);
  parser.runSync(tree);
  const content = new Converter(source, tree).blocks(tree.children);
  const body = content.filter((node) => node.type !== 'footnoteDefinition');
  const footnotes = content.filter((node) => node.type === 'footnoteDefinition');
  return {
    content: [...(body.length > 0 ? body : [{ type: 'paragraph' }]), ...footnotes],
    type: 'doc',
  };
}
