import { expect, test } from 'vite-plus/test';
import { removedSlugs, strandedSlugs, taxonomySave } from './item';

const label = { en: 'Lab', ko: '실험' };
const lab = { hue: null, icon: 'keyline-icons:test-tube', label, slug: 'lab' };

function accepts(items: unknown[]) {
  return taxonomySave.safeParse({ items, kind: 'categories', moves: {} }).success;
}

test('saving a list removes exactly the slugs that were dropped', () => {
  expect(removedSlugs(['lab', 'library', 'service'], [{ slug: 'lab' }, { slug: 'new' }])).toEqual([
    'library',
    'service',
  ]);
});

test('a list with a repeated slug, an empty Korean label or an unknown icon is refused', () => {
  expect(accepts([lab])).toBe(true);
  expect(accepts([lab, lab])).toBe(false);
  expect(accepts([{ ...lab, label: { en: 'x', ko: ' ' } }])).toBe(false);
  expect(accepts([{ ...lab, icon: 'keyline-icons:nope' }])).toBe(false);
});

test('a used item can only go when its uses move to an item that stays', () => {
  const existing = [
    { slug: 'lab', used: 3 },
    { slug: 'library', used: 0 },
    { slug: 'service', used: 1 },
  ];
  const kept = [{ slug: 'service' }];
  expect(strandedSlugs(existing, kept, {})).toEqual(['lab']);
  expect(strandedSlugs(existing, kept, { lab: 'library' })).toEqual(['lab']);
  expect(strandedSlugs(existing, kept, { lab: 'service' })).toEqual([]);
});
