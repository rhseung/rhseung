import { expect, test } from 'vite-plus/test';
import { transitionTypes } from '.';

const at = (href: string, index: number) => ({ href, state: { __TSR_index: index } });

test('the first render and a reload have no direction', () => {
  expect(transitionTypes({ toLocation: at('/ko/', 0) })).toEqual(['same']);
  expect(transitionTypes({ fromLocation: at('/ko/', 3), toLocation: at('/ko/', 3) })).toEqual([
    'same',
  ]);
});

test('a lower history index is a step back', () => {
  expect(transitionTypes({ fromLocation: at('/ko/notes', 4), toLocation: at('/ko/', 3) })).toEqual([
    'back',
  ]);
});

test('a new entry or a forward step goes ahead', () => {
  expect(transitionTypes({ fromLocation: at('/ko/', 3), toLocation: at('/ko/notes', 4) })).toEqual([
    'ahead',
  ]);
});

test('jumping to a heading on the same page skips the page transition', () => {
  expect(
    transitionTypes({
      fromLocation: at('/ko/posts/a', 3),
      toLocation: at('/ko/posts/a#claude', 4),
    }),
  ).toBe(false);
});
