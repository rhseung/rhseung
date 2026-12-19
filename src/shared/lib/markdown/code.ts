import type { Element, ElementContent, Root } from 'hast';
import { toString } from 'hast-util-to-string';
import type { BundledLanguage, Highlighter, ThemeRegistration } from 'shiki';
import { bundledLanguages, createHighlighter } from 'shiki';
import { visit } from 'unist-util-visit';

const roles = {
  comment: '#000001',
  function: '#000004',
  keyword: '#000003',
  number: '#000007',
  punctuation: '#000002',
  string: '#000006',
  type: '#000005',
} as const;

type Role = keyof typeof roles;

const roleOfColor = new Map<string, Role>([
  [roles.comment, 'comment'],
  [roles.function, 'function'],
  [roles.keyword, 'keyword'],
  [roles.number, 'number'],
  [roles.punctuation, 'punctuation'],
  [roles.string, 'string'],
  [roles.type, 'type'],
]);

const theme: ThemeRegistration = {
  colors: { 'editor.background': '#ffffff', 'editor.foreground': '#000000' },
  name: 'roles',
  tokenColors: [
    {
      scope: ['comment', 'punctuation.definition.comment'],
      settings: { foreground: roles.comment },
    },
    {
      scope: ['punctuation', 'meta.brace', 'keyword.operator', 'meta.separator'],
      settings: { foreground: roles.punctuation },
    },
    {
      scope: [
        'keyword',
        'storage',
        'constant.language',
        'variable.language',
        'keyword.operator.new',
        'keyword.operator.expression',
        'support.function.builtin.shell',
      ],
      settings: { foreground: roles.keyword },
    },
    {
      scope: [
        'entity.name.function',
        'support.function',
        'meta.function-call entity.name',
        'entity.name.command',
        'support.type.property-name',
        'punctuation.support.type.property-name',
        'entity.name.tag',
        'variable.other.key.toml',
      ],
      settings: { foreground: roles.function },
    },
    {
      scope: [
        'entity.name.type',
        'entity.name.class',
        'support.type',
        'support.class',
        'entity.other.inherited-class',
        'entity.name.namespace',
        'entity.name.section.toml',
      ],
      settings: { foreground: roles.type },
    },
    {
      scope: ['string', 'string.quoted', 'string.template', 'punctuation.definition.string'],
      settings: { foreground: roles.string },
    },
    {
      scope: [
        'constant.numeric',
        'constant.other',
        'constant.character',
        'variable.parameter.option',
        'constant.other.option',
        'variable.other.normal.shell',
        'punctuation.definition.variable.shell',
      ],
      settings: { foreground: roles.number },
    },
    { scope: ['string.unquoted.argument.shell'], settings: { foreground: '#000000' } },
  ],
  type: 'light',
};

const shellLanguages = new Set(['bash', 'console', 'sh', 'shell', 'shellscript', 'zsh']);

const aliases: Record<string, string> = { console: 'shellscript', zsh: 'shellscript' };

let highlighter: Promise<Highlighter> | undefined;

function getHighlighter() {
  highlighter ??= createHighlighter({ langs: [], themes: [theme] });
  return highlighter;
}

function isBundled(name: string): name is BundledLanguage {
  return Object.hasOwn(bundledLanguages, name);
}

async function grammar(lang: string) {
  const name = aliases[lang] ?? lang;
  if (!isBundled(name)) {
    return undefined;
  }
  const loaded = await getHighlighter();
  if (!loaded.getLoadedLanguages().includes(name)) {
    await loaded.loadLanguage(name);
  }
  return name;
}

function span(role: Role | undefined, text: string): ElementContent {
  const node: ElementContent = { type: 'text', value: text };
  return role
    ? { children: [node], properties: { dataToken: role }, tagName: 'span', type: 'element' }
    : node;
}

export interface CodeToken {
  role: Role | undefined;
  text: string;
}

export async function codeTokens(code: string, lang: string | undefined): Promise<CodeToken[][]> {
  const name = lang ? await grammar(lang) : undefined;
  if (!name) {
    return code.split('\n').map((line) => [{ role: undefined, text: line }]);
  }
  const lines = (await getHighlighter()).codeToTokensBase(code, { lang: name, theme });
  return lines.map((tokens) =>
    tokens.map((token) => ({
      role: roleOfColor.get(token.color?.toLowerCase() ?? ''),
      text: token.content,
    })),
  );
}

async function tokenize(code: string, lang: string | undefined) {
  return (await codeTokens(code, lang)).map((tokens) =>
    tokens.map(({ role, text }) => span(role, text)),
  );
}

function info(meta: string | undefined) {
  const title = /title=(?:"([^"]*)"|'([^']*)'|(\S+))/.exec(meta ?? '');
  return title ? (title[1] ?? title[2] ?? title[3] ?? '') : '';
}

function lineElement(kind: string, children: ElementContent[]): Element {
  return {
    children,
    properties: kind ? { dataLine: kind } : { dataLine: '' },
    tagName: 'span',
    type: 'element',
  };
}

function fileOf(code: Element) {
  const file = code.properties['dataFile'];
  return typeof file === 'string' ? file : info(code.data?.meta ?? undefined);
}

export async function codeBlock(code: string, lang: string | undefined, file: string) {
  const source = code.replace(/\n$/, '');
  const shell = lang !== undefined && shellLanguages.has(lang) && !file;
  const diff = lang === 'diff';
  const lines: Element[] = [];
  if (diff) {
    for (const line of source.split('\n')) {
      const kind = line.startsWith('+') ? 'add' : line.startsWith('-') ? 'del' : '';
      const body = kind ? line.slice(1).replace(/^ /, '') : line;
      lines.push(lineElement(kind, [span(undefined, body)]));
    }
  } else {
    let continued = false;
    const tokenized = await tokenize(source, lang);
    source.split('\n').forEach((line, index) => {
      const command =
        shell && !continued && line.trim() !== '' && !line.trimStart().startsWith('#');
      continued = shell && line.trimEnd().endsWith('\\');
      lines.push(lineElement(command ? 'command' : '', tokenized[index] ?? []));
    });
  }
  return {
    children: lines,
    properties: {
      code: source,
      file,
      kind: shell ? 'shell' : diff ? 'diff' : '',
      lang: lang ?? '',
    },
    tagName: 'md-code',
    type: 'element',
  } satisfies Element;
}

function language(node: Element) {
  const classes = node.properties['className'];
  if (!Array.isArray(classes)) {
    return undefined;
  }
  const found = classes.find((name) => String(name).startsWith('language-'));
  return found === undefined ? undefined : String(found).slice('language-'.length).toLowerCase();
}

export function rehypeCodeBlocks() {
  return async (tree: Root) => {
    const pending: Promise<void>[] = [];
    visit(tree, 'element', (node, index, parent) => {
      const [code] = node.children;
      if (
        node.tagName !== 'pre' ||
        !parent ||
        index === undefined ||
        code?.type !== 'element' ||
        code.tagName !== 'code' ||
        language(code) === 'math'
      ) {
        return;
      }
      pending.push(
        codeBlock(toString(code), language(code), fileOf(code)).then((block) => {
          parent.children[index] = block;
        }),
      );
    });
    await Promise.all(pending);
  };
}
