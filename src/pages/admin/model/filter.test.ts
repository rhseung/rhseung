import { expect, test } from 'vite-plus/test';
import { filterRows, isFiltered, noFilter } from './filter';
import { content } from './fixture';
import { adminRows } from './rows';

test('drafts, category and search narrow the rows together', async () => {
  const rows = adminRows('posts', await content());
  const slugs = (filter: Partial<typeof noFilter>) =>
    filterRows(rows, { ...noFilter, ...filter }).map((row) => row.slug);
  expect(slugs({})).toEqual(['draft', 'old']);
  expect(slugs({ drafts: true })).toEqual(['draft']);
  expect(slugs({ query: ' OLD ' })).toEqual(['old']);
  expect(slugs({ drafts: true, query: 'old' })).toEqual([]);
  expect(slugs({ category: 'service' })).toEqual([]);
});

test('blank search text is not a filter', () => {
  expect(isFiltered({ ...noFilter, query: '  ' })).toBe(false);
  expect(isFiltered({ ...noFilter, drafts: true })).toBe(true);
});
