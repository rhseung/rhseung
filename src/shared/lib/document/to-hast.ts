import type { JSONContent } from '@tiptap/core';
import type { Element, ElementContent, Properties, Root } from 'hast';
import { normalizeUri } from 'micromark-util-sanitize-uri';
import { hues } from '../../styles/palette';
import { calloutTones, figureAligns } from './attributes';

export type NoteTitles = ReadonlyMap<string, string>;

type Mark = NonNullable<JSONContent['marks']>[number];

interface Context {
  footnotes: { label: string; references: number }[];
  notes: NoteTitles;
}

function text(value: string): ElementContent {
  return { type: 'text', value };
}

function element(
  tagName: string,
  properties: Properties,
  children: ElementContent[] = [],
): Element {
  return { children, properties, tagName, type: 'element' };
}

function attr(node: { attrs?: JSONContent['attrs'] }, name: string) {
  const value: unknown = node.attrs?.[name];
  return typeof value === 'string' ? value : '';
}

function oneOf<T extends string>(values: readonly T[], value: string, fallback: T) {
  return values.find((item) => item === value) ?? fallback;
}

function wrapMark(content: ElementContent[], mark: Mark): ElementContent[] {
  switch (mark.type) {
    case 'abbr': {
      return [element('abbr', { title: attr(mark, 'title') || undefined }, content)];
    }
    case 'bold': {
      return [element('strong', {}, content)];
    }
    case 'code': {
      return [element('code', {}, content)];
    }
    case 'color': {
      const hue = hues.find((value) => value === attr(mark, 'hue'));
      return hue ? [element('span', { dataHue: hue }, content)] : content;
    }
    case 'highlight': {
      const hue = hues.find((value) => value === attr(mark, 'color'));
      return [element('mark', hue ? { dataHue: hue } : {}, content)];
    }
    case 'italic': {
      return [element('em', {}, content)];
    }
    case 'kbd': {
      return [element('kbd', {}, content)];
    }
    case 'link': {
      return [
        element(
          'a',
          { href: normalizeUri(attr(mark, 'href')), title: attr(mark, 'title') || undefined },
          content,
        ),
      ];
    }
    case 'strike': {
      return [element('del', {}, content)];
    }
    case 'subscript': {
      return [element('sub', {}, content)];
    }
    case 'superscript': {
      return [element('sup', {}, content)];
    }
    default: {
      return content;
    }
  }
}

function footnoteReference(label: string, context: Context): ElementContent {
  let index = context.footnotes.findIndex((note) => note.label === label);
  if (index === -1) {
    context.footnotes.push({ label, references: 0 });
    index = context.footnotes.length - 1;
  }
  const note = context.footnotes[index];
  const count = note ? (note.references += 1) : 1;
  const id = encodeURIComponent(label.toLowerCase());
  return element('sup', {}, [
    element(
      'a',
      {
        ariaDescribedBy: ['footnote-label'],
        dataFootnoteRef: true,
        href: `#user-content-fn-${id}`,
        id: `user-content-fnref-${id}${count > 1 ? `-${String(count)}` : ''}`,
      },
      [text(String(index + 1))],
    ),
  ]);
}

function inlineNode(node: JSONContent, context: Context): ElementContent[] {
  switch (node.type) {
    case 'footnoteReference': {
      return [footnoteReference(attr(node, 'label'), context)];
    }
    case 'hardBreak': {
      return [element('br', {}), text('\n')];
    }
    case 'image': {
      const width: unknown = node.attrs?.['width'];
      return [
        element('img', {
          alt: attr(node, 'alt'),
          src: normalizeUri(attr(node, 'src')),
          title: attr(node, 'title') || undefined,
          width: typeof width === 'number' && width > 0 ? Math.round(width) : undefined,
        }),
      ];
    }
    case 'keys': {
      return [element('md-keys', { keys: attr(node, 'keys'), os: attr(node, 'os') || undefined })];
    }
    case 'mathInline': {
      return [
        element('code', { className: ['language-math', 'math-inline'] }, [text(attr(node, 'tex'))]),
      ];
    }
    case 'noteLink': {
      const slug = attr(node, 'slug');
      const title = context.notes.get(slug);
      return [
        element('md-wikilink', { missing: title === undefined, slug }, [text(title ?? slug)]),
      ];
    }
    case 'text': {
      return [text(node.text ?? '')];
    }
    default: {
      return [];
    }
  }
}

function sameMark(a: Mark | undefined, b: Mark | undefined) {
  return (
    a !== undefined &&
    b !== undefined &&
    a.type === b.type &&
    JSON.stringify(a.attrs ?? {}) === JSON.stringify(b.attrs ?? {})
  );
}

function marked(nodes: JSONContent[], depth: number, context: Context): ElementContent[] {
  const result: ElementContent[] = [];
  let start = 0;
  while (start < nodes.length) {
    const mark = nodes[start]?.marks?.[depth];
    let end = start + 1;
    if (mark) {
      while (end < nodes.length && sameMark(nodes[end]?.marks?.[depth], mark)) {
        end += 1;
      }
      result.push(...wrapMark(marked(nodes.slice(start, end), depth + 1, context), mark));
    } else {
      result.push(...nodes.slice(start, end).flatMap((node) => inlineNode(node, context)));
    }
    start = end;
  }
  return result;
}

const markOrder = [
  'bold',
  'italic',
  'strike',
  'highlight',
  'color',
  'subscript',
  'superscript',
  'abbr',
  'kbd',
  'link',
  'code',
];

function rank(mark: Mark) {
  const index = markOrder.indexOf(mark.type);
  return index === -1 ? markOrder.length : index;
}

function inlines(node: JSONContent, context: Context) {
  const content = (node.content ?? []).map((child) =>
    child.marks ? { ...child, marks: child.marks.toSorted((a, b) => rank(a) - rank(b)) } : child,
  );
  return marked(content, 0, context);
}

function blocks(node: JSONContent, context: Context) {
  return (node.content ?? []).flatMap((child) => blockNode(child, context));
}

function listItem(node: JSONContent, context: Context): Element {
  if (node.type !== 'taskItem') {
    return element('li', {}, blocks(node, context));
  }
  const [first, ...rest] = blocks(node, context);
  const box = element('input', {
    checked: node.attrs?.['checked'] === true,
    disabled: true,
    type: 'checkbox',
  });
  const head =
    first?.type === 'element' && first.tagName === 'p'
      ? { ...first, children: [box, text(' '), ...first.children] }
      : element('p', {}, [box]);
  return element('li', { className: ['task-list-item'] }, [head, ...rest]);
}

function cell(node: JSONContent, context: Context): Element {
  const span = (name: string) => {
    const value: unknown = node.attrs?.[name];
    return typeof value === 'number' && value > 1 ? value : undefined;
  };
  const [only, ...rest] = blocks(node, context);
  const children =
    only?.type === 'element' && only.tagName === 'p' && rest.length === 0
      ? only.children
      : [only, ...rest].filter((child) => child !== undefined);
  return element(
    node.type === 'tableHeader' ? 'th' : 'td',
    { align: attr(node, 'align') || undefined, colSpan: span('colspan'), rowSpan: span('rowspan') },
    children,
  );
}

function table(node: JSONContent, context: Context): Element {
  const rows = node.content ?? [];
  const headerCount = rows.findIndex((row) =>
    (row.content ?? []).some((child) => child.type !== 'tableHeader'),
  );
  const split = headerCount === -1 ? rows.length : headerCount;
  const row = (item: JSONContent) =>
    element(
      'tr',
      {},
      (item.content ?? []).map((child) => cell(child, context)),
    );
  const sections = [
    split > 0 ? element('thead', {}, rows.slice(0, split).map(row)) : undefined,
    split < rows.length ? element('tbody', {}, rows.slice(split).map(row)) : undefined,
  ];
  return element(
    'table',
    {},
    sections.filter((section) => section !== undefined),
  );
}

function statValue(value: string): ElementContent[] {
  const match = /^([\d.,]+)(.*)$/.exec(value);
  if (!match?.[1]) {
    return [text(value)];
  }
  return match[2] ? [text(match[1]), element('span', {}, [text(match[2])])] : [text(match[1])];
}

function blockNode(node: JSONContent, context: Context): ElementContent[] {
  switch (node.type) {
    case 'blockquote': {
      return [element('blockquote', {}, blocks(node, context))];
    }
    case 'bulletList':
    case 'taskList': {
      const items = (node.content ?? []).map((child) => listItem(child, context));
      const tasks = items.some((item) => item.properties['className'] !== undefined);
      return [element('ul', tasks ? { className: ['contains-task-list'] } : {}, items)];
    }
    case 'callout': {
      return [
        element(
          'md-callout',
          {
            title: attr(node, 'title') || undefined,
            tone: oneOf(calloutTones, attr(node, 'tone'), 'note'),
          },
          blocks(node, context),
        ),
      ];
    }
    case 'codeBlock': {
      const language = attr(node, 'language');
      const file = attr(node, 'file');
      const code = element(
        'code',
        { className: language ? [`language-${language}`] : undefined, dataFile: file || undefined },
        [text(`${(node.content ?? []).map((child) => child.text ?? '').join('')}\n`)],
      );
      return [element('pre', {}, [code])];
    }
    case 'details': {
      const [summary, content] = node.content ?? [];
      const label = (summary?.content ?? []).map((child) => child.text ?? '').join('');
      return [element('md-details', { summary: label }, content ? blocks(content, context) : [])];
    }
    case 'figure': {
      const caption = attr(node, 'caption');
      const align = oneOf(figureAligns, attr(node, 'align'), 'center');
      return [
        element('figure', align === 'center' ? {} : { dataAlign: align }, [
          ...blocks(node, context),
          ...(caption ? [element('figcaption', {}, [text(caption)])] : []),
        ]),
      ];
    }
    case 'heading': {
      const level: unknown = node.attrs?.['level'];
      const depth = typeof level === 'number' && level >= 1 && level <= 6 ? level : 2;
      return [element(`h${String(depth)}`, {}, inlines(node, context))];
    }
    case 'horizontalRule': {
      return [element('hr', {})];
    }
    case 'mathBlock': {
      return [
        element('pre', {}, [
          element('code', { className: ['language-math', 'math-display'] }, [
            text(attr(node, 'tex')),
          ]),
        ]),
      ];
    }
    case 'orderedList': {
      const start: unknown = node.attrs?.['start'];
      return [
        element(
          'ol',
          typeof start === 'number' && start !== 1 ? { start } : {},
          (node.content ?? []).map((child) => listItem(child, context)),
        ),
      ];
    }
    case 'paragraph': {
      return [element('p', {}, inlines(node, context))];
    }
    case 'stats': {
      return [
        element(
          'div',
          { dataStats: '' },
          (node.content ?? []).map((stat) =>
            element('div', { dataStat: '' }, [
              element('b', {}, statValue(attr(stat, 'value'))),
              element('span', {}, [text(attr(stat, 'label'))]),
            ]),
          ),
        ),
      ];
    }
    case 'steps': {
      return [
        element(
          'ol',
          { dataSteps: '' },
          (node.content ?? []).map((step) =>
            element('li', {}, [
              element('b', {}, [text(attr(step, 'title'))]),
              ...blocks(step, context),
            ]),
          ),
        ),
      ];
    }
    case 'table': {
      return [table(node, context)];
    }
    default: {
      return [];
    }
  }
}

function footnoteSection(definitions: Map<string, JSONContent>, context: Context) {
  const items = context.footnotes.flatMap(({ label, references }, index) => {
    const definition = definitions.get(label);
    if (!definition) {
      return [];
    }
    const id = encodeURIComponent(label.toLowerCase());
    const body = blocks(definition, context);
    const backrefs = Array.from({ length: references }, (_, reference) =>
      element(
        'a',
        {
          ariaLabel: `본문 ${String(index + 1)}번 자리로`,
          className: ['data-footnote-backref'],
          dataFootnoteBackref: '',
          href: `#user-content-fnref-${id}${reference > 0 ? `-${String(reference + 1)}` : ''}`,
        },
        [text('↩'), ...(reference > 0 ? [element('sup', {}, [text(String(reference + 1))])] : [])],
      ),
    );
    const tail = body.at(-1);
    if (tail?.type === 'element' && tail.tagName === 'p') {
      tail.children.push(...backrefs.flatMap((link) => [text(' '), link]));
    } else {
      body.push(...backrefs);
    }
    return [element('li', { id: `user-content-fn-${id}` }, body)];
  });
  if (items.length === 0) {
    return [];
  }
  return [
    element('section', { className: ['footnotes'], dataFootnotes: true }, [
      element('h2', { className: [], id: 'footnote-label' }, [text('각주')]),
      element('ol', {}, items),
    ]),
  ];
}

export function documentToHast(document: JSONContent, notes: NoteTitles = new Map()): Root {
  const context: Context = { footnotes: [], notes };
  const definitions = new Map<string, JSONContent>();
  const body = (document.content ?? []).flatMap((node) => {
    if (node.type === 'footnoteDefinition') {
      definitions.set(attr(node, 'label'), node);
      return [];
    }
    return blockNode(node, context);
  });
  return { children: [...body, ...footnoteSection(definitions, context)], type: 'root' };
}
