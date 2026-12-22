import type { JSONContent } from '@tiptap/core';
import { expect, test } from 'vite-plus/test';
import { parseDocument } from './document';
import { documentText } from './text';

const text = (value: string, ...marks: NonNullable<JSONContent['marks']>): JSONContent => ({
  marks,
  text: value,
  type: 'text',
});
const paragraph = (...content: JSONContent[]): JSONContent => ({ content, type: 'paragraph' });

function read(...content: JSONContent[]) {
  return documentText(parseDocument({ content, type: 'doc' }));
}

test('prose reads like Markdown', () => {
  expect(
    read(
      { attrs: { level: 2 }, content: [text('Title')], type: 'heading' },
      paragraph(
        text('a '),
        text('b', { type: 'bold' }),
        text('c', { attrs: { href: 'https://example.com' }, type: 'link' }),
      ),
      {
        content: [{ content: [paragraph(text('item'))], type: 'listItem' }],
        type: 'bulletList',
      },
      { attrs: { language: 'ts' }, content: [text('let a;')], type: 'codeBlock' },
    ),
  ).toMatchInlineSnapshot(`
    "## Title

    a **b**[c](https://example.com)

    <bulletList>
      - item
    </bulletList>

    \`\`\`ts
    let a;
    \`\`\`
    "
  `);
});

test('site blocks show the attributes that differ from the default', () => {
  expect(
    read({
      attrs: { title: 'Note', tone: 'warning' },
      content: [paragraph({ attrs: { tex: 'x^2' }, type: 'mathInline' })],
      type: 'callout',
    }),
  ).toMatchInlineSnapshot(`
    "<callout title="Note" tone="warning">
      <mathInline tex="x^2" />
    </callout>
    "
  `);
});

test('an unknown block is rejected', () => {
  expect(() => read({ type: 'banner' })).toThrow('banner');
});
