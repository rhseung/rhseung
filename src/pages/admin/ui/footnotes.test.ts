import { getSchema } from '@tiptap/core';
import { expect, test } from 'vite-plus/test';
import { documentExtensions } from '@/shared/lib/document/schema';
import { nextFootnoteLabel } from './footnotes';

const schema = getSchema(documentExtensions);

test('a new footnote takes the number after the highest one in the document', () => {
  const doc = schema.nodeFromJSON({
    content: [
      {
        content: [
          { text: 'a', type: 'text' },
          { attrs: { label: '1' }, type: 'footnoteReference' },
          { attrs: { label: '3' }, type: 'footnoteReference' },
        ],
        type: 'paragraph',
      },
      { attrs: { label: '1' }, content: [{ type: 'paragraph' }], type: 'footnoteDefinition' },
    ],
    type: 'doc',
  });
  expect(nextFootnoteLabel(doc)).toBe('4');
  expect(
    nextFootnoteLabel(schema.nodeFromJSON({ content: [{ type: 'paragraph' }], type: 'doc' })),
  ).toBe('1');
});
