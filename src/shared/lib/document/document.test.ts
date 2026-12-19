import type { JSONContent } from '@tiptap/core';
import { getSchema } from '@tiptap/core';
import type { ElementContent } from 'hast';
import { expect, test } from 'vite-plus/test';
import { documentExtensions } from './schema';
import { documentToHast } from './to-hast';

const schema = getSchema(documentExtensions);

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
