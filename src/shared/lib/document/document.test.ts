import { readFileSync } from 'node:fs';
import type { JSONContent } from '@tiptap/core';
import { getSchema } from '@tiptap/core';
import type { ElementContent, Properties, Root, RootContent } from 'hast';
import { expect, test } from 'vite-plus/test';
import { markdownToTree } from '../markdown/markdown';
import { markdownToDocument } from './from-markdown';
import { documentToTree } from './render';
import { documentExtensions } from './schema';
import { documentToHast } from './to-hast';

const schema = getSchema(documentExtensions);
const showcase = readFileSync(new URL('showcase.fixture.md', import.meta.url), 'utf8');

const blockParents = new Set([
  'blockquote',
  'div',
  'figure',
  'li',
  'md-callout',
  'md-code',
  'md-details',
  'ol',
  'root',
  'section',
  'table',
  'tbody',
  'thead',
  'tr',
  'ul',
]);

interface Shape {
  children?: Shape[];
  properties?: Properties;
  tagName?: string;
  value?: string;
}

function shape(node: Root | RootContent, parent = 'root'): Shape {
  if (node.type === 'text') {
    return { value: parent === 'md-code' ? node.value : node.value.replaceAll(/\s+/g, ' ') };
  }
  if (node.type !== 'root' && node.type !== 'element') {
    return {};
  }
  const tagName = node.type === 'root' ? 'root' : node.tagName;
  const children: Shape[] = [];
  for (const child of node.children) {
    const next = shape(child, tagName);
    const last = children.at(-1);
    if (next.value !== undefined && last?.value !== undefined) {
      last.value = (last.value + next.value).replaceAll(/\s+/g, ' ');
    } else if (next.value !== undefined || next.tagName !== undefined) {
      children.push(next);
    }
  }
  const properties =
    node.type === 'element'
      ? Object.fromEntries(
          Object.entries(node.properties)
            .filter(
              ([, value]) => value !== undefined && !(Array.isArray(value) && value.length === 0),
            )
            .toSorted(([a], [b]) => a.localeCompare(b)),
        )
      : {};
  return {
    children: children.filter(
      (child) => !(blockParents.has(tagName) && child.value?.trim() === ''),
    ),
    properties,
    tagName,
  };
}

test('a migrated markdown body renders the same tree as the markdown renderer', async () => {
  const document = markdownToDocument(showcase);
  expect(shape(await documentToTree(document))).toEqual(shape(await markdownToTree(showcase)));
});

test('a migrated body is a valid editor document and survives an editor round trip', async () => {
  const node = schema.nodeFromJSON(markdownToDocument(showcase));
  expect(() => node.check()).not.toThrow();
  expect(shape(await documentToTree(node.toJSON()))).toEqual(shape(await markdownToTree(showcase)));
});

function filled(name: string): JSONContent | undefined {
  const json: JSONContent | undefined = schema.nodes[name]?.createAndFill()?.toJSON();
  return json;
}

test('every block node in the schema renders to something', () => {
  const blocks = Object.values(schema.nodes).filter((type) => type.isInGroup('block'));
  for (const type of blocks) {
    const node = filled(type.name);
    expect(node, type.name).toBeDefined();
    const tree = documentToHast({ content: node ? [node] : [], type: 'doc' });
    expect(tree.children.length, type.name).toBeGreaterThan(0);
  }
});

test('every inline node and mark in the schema renders to something', () => {
  const inlines = Object.values(schema.nodes).filter(
    (type) => type.isInGroup('inline') && type.name !== 'text',
  );
  for (const type of inlines) {
    const node = filled(type.name);
    const [paragraph] = documentToHast({
      content: [{ content: node ? [node] : [], type: 'paragraph' }],
      type: 'doc',
    }).children;
    expect(paragraph?.type === 'element' && paragraph.children.length, type.name).toBeGreaterThan(
      0,
    );
  }
  for (const name of Object.keys(schema.marks)) {
    const [paragraph] = documentToHast({
      content: [
        {
          content: [
            {
              marks: [{ attrs: { color: 'blue', hue: 'blue' }, type: name }],
              text: 'x',
              type: 'text',
            },
          ],
          type: 'paragraph',
        },
      ],
      type: 'doc',
    }).children;
    const [first]: ElementContent[] = paragraph?.type === 'element' ? paragraph.children : [];
    expect(first?.type, name).toBe('element');
  }
});

test('colors outside the palette are dropped', () => {
  const [paragraph] = documentToHast({
    content: [
      {
        content: [
          { marks: [{ attrs: { hue: '#ff0000' }, type: 'color' }], text: 'x', type: 'text' },
        ],
        type: 'paragraph',
      },
    ],
    type: 'doc',
  }).children;
  expect(paragraph).toMatchObject({ children: [{ type: 'text', value: 'x' }] });
});

test('note links resolve titles and mark missing notes', () => {
  const [paragraph] = documentToHast(
    {
      content: [
        {
          content: [
            { attrs: { slug: 'graph' }, type: 'noteLink' },
            { attrs: { slug: 'gone' }, type: 'noteLink' },
          ],
          type: 'paragraph',
        },
      ],
      type: 'doc',
    },
    new Map([['graph', '그래프']]),
  ).children;
  expect(paragraph).toMatchObject({
    children: [
      { children: [{ value: '그래프' }], properties: { missing: false, slug: 'graph' } },
      { children: [{ value: 'gone' }], properties: { missing: true, slug: 'gone' } },
    ],
  });
});

test('a resized image keeps its width on the site', () => {
  const [paragraph] = documentToHast({
    content: [
      {
        content: [{ attrs: { alt: '', src: '/a.png', width: 291.6 }, type: 'image' }],
        type: 'paragraph',
      },
    ],
    type: 'doc',
  }).children;
  expect(paragraph).toMatchObject({ children: [{ properties: { width: 292 }, tagName: 'img' }] });
});
