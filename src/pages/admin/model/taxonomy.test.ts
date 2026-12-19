import { expect, test } from 'vite-plus/test';
import { removedSlugs, taxonomySave } from './taxonomy';

const label = { en: 'Lab', ko: '실험' };

test('saving a list removes exactly the slugs that were dropped', () => {
  expect(removedSlugs(['lab', 'library', 'service'], [{ slug: 'lab' }, { slug: 'new' }])).toEqual([
    'library',
    'service',
  ]);
});

test('a list with a repeated slug or an empty Korean label is refused', () => {
  expect(
    taxonomySave.safeParse({
      items: [
        { label, slug: 'lab' },
        { label, slug: 'lab' },
      ],
      kind: 'categories',
    }).success,
  ).toBe(false);
  expect(
    taxonomySave.safeParse({
      items: [{ label: { en: 'x', ko: ' ' }, slug: 'lab' }],
      kind: 'categories',
    }).success,
  ).toBe(false);
  expect(
    taxonomySave.safeParse({ items: [{ label, slug: 'lab' }], kind: 'categories' }).success,
  ).toBe(true);
});
