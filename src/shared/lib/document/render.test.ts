import type { JSONContent } from '@tiptap/core';
import type { Element, Root } from 'hast';
import { toString } from 'hast-util-to-string';
import { visit } from 'unist-util-visit';
import { expect, test } from 'vite-plus/test';
import { collectBacklinks, noteMentions, outline, snippet } from '../markdown';
import { documentToTree } from './render';

function find(tree: Root, tagName: string) {
  const found: Element[] = [];
  visit(tree, 'element', (node) => {
    if (node.tagName === tagName) {
      found.push(node);
    }
  });
  return found;
}

const doc = (...content: JSONContent[]): JSONContent => ({ content, type: 'doc' });
const text = (value: string): JSONContent => ({ text: value, type: 'text' });
const paragraph = (...content: JSONContent[]): JSONContent => ({ content, type: 'paragraph' });
const heading = (level: number, value: string): JSONContent => ({
  attrs: { level },
  content: [text(value)],
  type: 'heading',
});
const link = (slug: string): JSONContent => ({ attrs: { slug }, type: 'noteLink' });
const code = (language: string, value: string, file = ''): JSONContent => ({
  attrs: { file, language },
  content: [text(value)],
  type: 'codeBlock',
});

test('headings get stable ids for anchors', async () => {
  const tree = await documentToTree(doc(heading(2, '왜 만들었나'), paragraph(text('본문'))));
  expect(tree.children[0]).toMatchObject({ properties: { id: '왜-만들었나' }, tagName: 'h2' });
});

test('code tokens are tagged with a syntax role instead of a color', async () => {
  const tree = await documentToTree(doc(code('ts', 'const answer = "42";')));
  const [block] = find(tree, 'md-code');
  expect(block?.properties).toMatchObject({ code: 'const answer = "42";', lang: 'ts' });
  const roles = find(tree, 'span').flatMap((span) => {
    const role = span.properties['dataToken'];
    return typeof role === 'string' ? [[role, toString(span)]] : [];
  });
  expect(roles).toContainEqual(['keyword', 'const']);
  expect(roles.some(([role, value]) => role === 'string' && value?.includes('42'))).toBe(true);
});

test('shell blocks mark command lines but not comments or continuations', async () => {
  const tree = await documentToTree(doc(code('zsh', '# setup\nbrew install \\\n  chezmoi\nls')));
  const lines = find(tree, 'span').filter((span) => 'dataLine' in span.properties);
  expect(lines.map((line) => line.properties['dataLine'])).toEqual(['', 'command', '', 'command']);
  expect(find(tree, 'md-code')[0]?.properties['kind']).toBe('shell');
});

test('a titled shell block is a file, so it has no prompts', async () => {
  const tree = await documentToTree(doc(code('sh', 'ls', 'install.sh')));
  expect(find(tree, 'md-code')[0]?.properties).toMatchObject({ file: 'install.sh', kind: '' });
});

test('diff lines draw their sign in the margin and copy as written', async () => {
  const tree = await documentToTree(doc(code('diff', '- old\n+ new\n same')));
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
  const tree = await documentToTree(
    doc(
      paragraph(
        text('넓이는 '),
        { attrs: { tex: String.raw`\pi r^2` }, type: 'mathInline' },
        text(' 이다.'),
      ),
      { attrs: { tex: 'E = mc^2' }, type: 'mathBlock' },
    ),
  );
  expect(find(tree, 'math')).toHaveLength(2);
  expect(find(tree, 'div').some((div) => 'dataEquation' in div.properties)).toBe(true);
});

test('the outline lists h2 and h3 but not the footnote heading', async () => {
  const tree = await documentToTree(
    doc(
      heading(2, '하나'),
      heading(3, '둘'),
      heading(4, '셋'),
      paragraph(text('본문'), { attrs: { label: '1' }, type: 'footnoteReference' }),
      { attrs: { label: '1' }, content: [paragraph(text('각주'))], type: 'footnoteDefinition' },
    ),
  );
  expect(outline(tree)).toEqual([
    { depth: 2, id: '하나', text: '하나' },
    { depth: 3, id: '둘', text: '둘' },
  ]);
});

test('tables sit in a scroll frame and task boxes are named by their item', async () => {
  const cell = (type: string, value: string): JSONContent => ({
    attrs: { align: null },
    content: [paragraph(text(value))],
    type,
  });
  const tree = await documentToTree(
    doc(
      {
        content: [
          { content: [cell('tableHeader', 'a')], type: 'tableRow' },
          { content: [cell('tableCell', '1')], type: 'tableRow' },
        ],
        type: 'table',
      },
      {
        content: [
          { attrs: { checked: true }, content: [paragraph(text('끝낸 일'))], type: 'taskItem' },
        ],
        type: 'taskList',
      },
    ),
  );
  expect(find(tree, 'div').some((div) => 'dataTable' in div.properties)).toBe(true);
  expect(find(tree, 'input')[0]?.properties).toMatchObject({ ariaLabel: '끝낸 일', checked: true });
});

test('a mention carries the paragraph around it as context, and missing notes are not mentions', async () => {
  const notes = new Map([['path-tracing', '패스 트레이싱']]);
  const tree = await documentToTree(
    doc(
      paragraph(text('렌더링 방정식은 '), link('path-tracing'), text(' 으로 푼다.')),
      paragraph(link('nowhere')),
    ),
    { notes },
  );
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
  const value = `${'가'.repeat(40)} [[패스 트레이싱]] ${'나'.repeat(40)}`;
  expect(snippet(value, '[[패스 트레이싱]]')).toBe(
    `… ${'가'.repeat(13)} [[패스 트레이싱]] ${'나'.repeat(13)} …`,
  );
});
