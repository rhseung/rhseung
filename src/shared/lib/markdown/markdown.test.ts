import type { Element, Root } from 'hast';
import { toString } from 'hast-util-to-string';
import { visit } from 'unist-util-visit';
import { expect, test } from 'vite-plus/test';
import {
  collectBacklinks,
  markdownToTree,
  noteMentions,
  outline,
  readingMinutes,
  snippet,
} from '.';

function find(tree: Root, tagName: string) {
  const found: Element[] = [];
  visit(tree, 'element', (node) => {
    if (node.tagName === tagName) {
      found.push(node);
    }
  });
  return found;
}

test('headings get stable ids for anchors', async () => {
  const tree = await markdownToTree('## 왜 만들었나\n\n본문');
  expect(tree.children[0]).toMatchObject({ properties: { id: '왜-만들었나' }, tagName: 'h2' });
});

test('raw html stays text, never markup', async () => {
  const tree = await markdownToTree('<script>alert(1)</script>');
  expect(JSON.stringify(tree)).not.toContain('"tagName":"script"');
});

test('code tokens are tagged with a syntax role instead of a color', async () => {
  const tree = await markdownToTree('```ts\nconst answer = "42";\n```');
  const [block] = find(tree, 'md-code');
  expect(block?.properties).toMatchObject({ code: 'const answer = "42";', lang: 'ts' });
  const roles = find(tree, 'span').flatMap((span) => {
    const role = span.properties['dataToken'];
    return typeof role === 'string' ? [[role, toString(span)]] : [];
  });
  expect(roles).toContainEqual(['keyword', 'const']);
  expect(roles.some(([role, text]) => role === 'string' && text?.includes('42'))).toBe(true);
});

test('shell blocks mark command lines but not comments or continuations', async () => {
  const tree = await markdownToTree('```zsh\n# setup\nbrew install \\\n  chezmoi\nls\n```');
  const lines = find(tree, 'span').filter((span) => 'dataLine' in span.properties);
  expect(lines.map((line) => line.properties['dataLine'])).toEqual(['', 'command', '', 'command']);
  expect(find(tree, 'md-code')[0]?.properties['kind']).toBe('shell');
});

test('a titled shell block is a file, so it has no prompts', async () => {
  const tree = await markdownToTree('```sh title="install.sh"\nls\n```');
  expect(find(tree, 'md-code')[0]?.properties).toMatchObject({ file: 'install.sh', kind: '' });
});

test('diff lines draw their sign in the margin and copy as written', async () => {
  const tree = await markdownToTree('```diff\n- old\n+ new\n same\n```');
  const [block] = find(tree, 'md-code');
  expect(block?.properties['code']).toBe('- old\n+ new\n same');
  const lines = find(tree, 'span').filter((span) => 'dataLine' in span.properties);
  expect(lines.map((line) => [line.properties['dataLine'], toString(line)])).toEqual([
    ['del', 'old'],
    ['add', 'new'],
    ['', ' same'],
  ]);
});

test('math renders to MathML at build time', async () => {
  const tree = await markdownToTree('넓이는 $\\pi r^2$ 이다.\n\n$$\nE = mc^2\n$$');
  expect(find(tree, 'math')).toHaveLength(2);
  expect(find(tree, 'div').some((div) => 'dataEquation' in div.properties)).toBe(true);
});

test('site directives become site elements', async () => {
  const tree = await markdownToTree(
    [
      ':::callout{tone="tip" title="알아 두기"}\n본문\n:::',
      ':::figure{caption="설명"}\n![그림](/media/a.png)\n:::',
      ':::stats\n::stat{value="800+" label="사용자"}\n:::',
      '::::steps\n:::step{title="설치"}\n내용\n:::\n::::',
      ':::details{summary="더 보기"}\n숨긴 내용\n:::',
      '저장은 :keys[cmd s], 물은 H:sub[2]O.',
    ].join('\n\n'),
  );
  expect(find(tree, 'md-callout')[0]?.properties).toMatchObject({
    title: '알아 두기',
    tone: 'tip',
  });
  expect(toString(find(tree, 'figcaption')[0] ?? tree)).toBe('설명');
  expect(toString(find(tree, 'b')[0] ?? tree)).toBe('800+');
  expect(toString(find(tree, 'b')[0]?.children[1] ?? tree)).toBe('+');
  expect(find(tree, 'ol')[0]?.properties).toHaveProperty('dataSteps');
  expect(find(tree, 'md-details')[0]?.properties).toMatchObject({ summary: '더 보기' });
  expect(find(tree, 'md-keys')[0]?.properties).toMatchObject({ keys: 'cmd s' });
  expect(toString(find(tree, 'sub')[0] ?? tree)).toBe('2');
});

test('an unknown directive is left as the text it was written as', async () => {
  const tree = await markdownToTree('TODO:fix the build');
  expect(toString(tree)).toBe('TODO:fix the build');
});

test('an unknown callout tone falls back to a note', async () => {
  const tree = await markdownToTree(':::callout{tone="loud"}\n본문\n:::');
  expect(find(tree, 'md-callout')[0]?.properties['tone']).toBe('note');
});

test('the outline lists h2 and h3 but not the footnote heading', async () => {
  const tree = await markdownToTree('## 하나\n\n### 둘\n\n#### 셋\n\n본문[^1]\n\n[^1]: 각주');
  expect(outline(tree)).toEqual([
    { depth: 2, id: '하나', text: '하나' },
    { depth: 3, id: '둘', text: '둘' },
  ]);
});

test('reading time counts prose and weighs code blocks lightly', () => {
  expect(readingMinutes('짧은 글')).toBe(1);
  expect(readingMinutes('가'.repeat(1500))).toBe(3);
  expect(readingMinutes(`\`\`\`\n${'x'.repeat(2000)}\n\`\`\``)).toBe(1);
});

test('list items always hold paragraphs so nested blocks get the same spacing', async () => {
  const tree = await markdownToTree('- 하나\n  - 둘');
  expect(find(tree, 'li')[0]?.children.find((child) => child.type === 'element')).toMatchObject({
    tagName: 'p',
  });
});

test('tables sit in a scroll frame and task boxes are named by their item', async () => {
  const tree = await markdownToTree('| a |\n| - |\n| 1 |\n\n- [x] 끝낸 일');
  expect(find(tree, 'div').some((div) => 'dataTable' in div.properties)).toBe(true);
  expect(find(tree, 'input')[0]?.properties).toMatchObject({ ariaLabel: '끝낸 일', checked: true });
});

test('a wikilink names its note by title and points at the note', async () => {
  const notes = new Map([['monte-carlo', '몬테카를로 적분']]);
  const tree = await markdownToTree('[[monte-carlo]] 와 [[missing]] 을 본다.', { notes });
  expect(find(tree, 'md-wikilink').map((link) => [link.properties, toString(link)])).toEqual([
    [{ href: '/notes/monte-carlo', missing: false, slug: 'monte-carlo' }, '몬테카를로 적분'],
    [{ href: '/notes/missing', missing: true, slug: 'missing' }, 'missing'],
  ]);
});

test('wikilink syntax inside code stays as written', async () => {
  const tree = await markdownToTree('`[[not-a-link]]`', { notes: new Map() });
  expect(find(tree, 'md-wikilink')).toHaveLength(0);
});

test('a mention carries the paragraph around it as context, and missing notes are not mentions', async () => {
  const notes = new Map([['path-tracing', '패스 트레이싱']]);
  const tree = await markdownToTree('렌더링 방정식은 [[path-tracing]] 으로 푼다.\n\n[[nowhere]]', {
    notes,
  });
  expect(noteMentions(tree)).toEqual([
    { context: '렌더링 방정식은 [[패스 트레이싱]] 으로 푼다.', slug: 'path-tracing' },
  ]);
});

test('backlinks list each linking note once and ignore a note linking to itself', () => {
  const backlinks = collectBacklinks([
    {
      mentions: [
        { context: 'a to b', slug: 'b' },
        { context: 'a to b again', slug: 'b' },
        { context: 'a to a', slug: 'a' },
      ],
      slug: 'a',
      title: 'A',
    },
    { mentions: [{ context: 'c to b', slug: 'b' }], slug: 'c', title: 'C' },
  ]);
  expect(backlinks.get('b')).toEqual([
    { context: 'a to b', slug: 'a', title: 'A' },
    { context: 'c to b', slug: 'c', title: 'C' },
  ]);
  expect(backlinks.has('a')).toBe(false);
});

test('a long paragraph is cut to a window around the link', () => {
  const text = `${'가'.repeat(40)} [[패스 트레이싱]] ${'나'.repeat(40)}`;
  expect(snippet(text, '[[패스 트레이싱]]')).toBe(
    `… ${'가'.repeat(13)} [[패스 트레이싱]] ${'나'.repeat(13)} …`,
  );
});
