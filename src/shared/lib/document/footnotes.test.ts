import { toString } from 'hast-util-to-string';
import { expect, test } from 'vite-plus/test';
import { footnoteNotes, isFootnoteHref } from './footnotes';
import { footnoteTree } from './render';
import { documentToHast } from './to-hast';

const tree = documentToHast({
  content: [
    {
      content: [
        { text: 'see', type: 'text' },
        { attrs: { label: 'a' }, type: 'footnoteReference' },
      ],
      type: 'paragraph',
    },
    {
      attrs: { label: 'a' },
      content: [{ content: [{ text: 'the note', type: 'text' }], type: 'paragraph' }],
      type: 'footnoteDefinition',
    },
  ],
  type: 'doc',
});

test('a footnote reference finds its note text without the way back', () => {
  const notes = footnoteNotes(tree);
  const note = notes.get('#user-content-fn-a');
  expect(note && toString(note)).toBe('the note');
  expect(isFootnoteHref('#user-content-fn-a')).toBe(true);
  expect(isFootnoteHref('https://example.com')).toBe(false);
});

test('reading the notes leaves the footnote list as it was', () => {
  const before = JSON.stringify(tree);
  footnoteNotes(tree);
  expect(JSON.stringify(tree)).toBe(before);
});

test('one footnote renders through the same pipeline as the page, and an empty one renders nothing', async () => {
  const note = await footnoteTree({
    attrs: { label: '1' },
    content: [{ content: [{ text: 'the note', type: 'text' }], type: 'paragraph' }],
    type: 'footnoteDefinition',
  });
  expect(note && toString(note)).toBe('the note');
  expect(
    await footnoteTree({
      attrs: { label: '2' },
      content: [{ type: 'paragraph' }],
      type: 'footnoteDefinition',
    }),
  ).toBeUndefined();
});
