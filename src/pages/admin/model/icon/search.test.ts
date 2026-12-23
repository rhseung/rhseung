import { expect, test } from 'vite-plus/test';
import { resolveIcon } from '../../../../../build/icons';
import { defaultIcon, iconGroups, isIconId } from './registry';
import { leadingWith, searchIcons } from './search';

function found(query: string) {
  return searchIcons(iconGroups, query).flatMap(({ icons }) => icons.map(({ id }) => id));
}

test('icons are found by their Korean name, related words and English name', () => {
  expect(found('시험관')).toEqual(['keyline-icons:test-tube']);
  expect(found('깃허브')).toEqual(['simple-icons:github']);
  expect(found('ROCKET')).toEqual(['keyline-icons:rocket']);
  expect(found('없는 말')).toEqual([]);
});

test('every offered icon is unique and can be drawn on the site', async () => {
  const ids = found('');
  expect(new Set(ids).size).toBe(ids.length);
  expect(isIconId(defaultIcon)).toBe(true);
  await expect(Promise.all(ids.map((id) => resolveIcon(id)))).resolves.toHaveLength(ids.length);
});

test('chosen groups come first in the given order', () => {
  const ids = leadingWith(iconGroups, ['logo', 'link']).map(({ id }) => id);
  expect(ids.slice(0, 3)).toEqual(['logo', 'link', 'develop']);
});
