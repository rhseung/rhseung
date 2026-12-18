import { toString } from 'hast-util-to-string';
import { expect, test } from 'vite-plus/test';
import { footnoteNotes, isFootnoteHref } from './footnotes';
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
