import { getSchema } from '@tiptap/core';
import { expect, test } from 'vite-plus/test';
import { documentExtensions } from '@/shared/lib/document/schema';
import {
  footnoteReferenceEnd,
  footnoteDefinition,
  footnoteTextEnd,
  nextFootnoteLabel,
} from './footnotes';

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

test('a footnote number leads to the end of its own note text', () => {
  const json = {
    content: [
      {
        content: [
          { text: 'a', type: 'text' },
          { attrs: { label: '1' }, type: 'footnoteReference' },
          { attrs: { label: '2' }, type: 'footnoteReference' },
        ],
        type: 'paragraph',
      },
      {
        attrs: { label: '1' },
        content: [{ content: [{ text: 'one', type: 'text' }], type: 'paragraph' }],
        type: 'footnoteDefinition',
      },
      {
        attrs: { label: '2' },
        content: [{ content: [{ text: 'two', type: 'text' }], type: 'paragraph' }],
        type: 'footnoteDefinition',
      },
    ],
    type: 'doc',
  };
  const doc = schema.nodeFromJSON(json);
  for (const [label, text] of [
    ['1', 'one'],
    ['2', 'two'],
  ] as const) {
    const end = footnoteTextEnd(doc, label) ?? 0;
    expect(doc.textBetween(end - text.length, end)).toBe(text);
    expect(doc.resolve(end).parent.type.name).toBe('paragraph');
  }
  expect(footnoteTextEnd(doc, '9')).toBeUndefined();
  const back = footnoteReferenceEnd(doc, '2') ?? 0;
  expect(doc.resolve(back).nodeBefore?.attrs['label']).toBe('2');
  expect(footnoteDefinition(json, '1')?.attrs).toEqual({ label: '1' });
  expect(footnoteDefinition(json, '9')).toBeUndefined();
});
