import { expect, test } from 'vite-plus/test';
import type { AdminRow } from '../rows';
import type { Condition } from './filter';
import { countOf, filterRows, isFiltered, noFilter, toggle } from './filter';

function row(slug: string, rest: Partial<AdminRow>): AdminRow {
  return {
    date: '',
    draft: false,
    note: '',
    slug,
    summary: '',
    title: slug,
    updated: 0,
    year: 2026,
    ...rest,
  };
}

const rows = [
  row('a', { category: 'lab', draft: true, ongoing: true, tags: ['x', 'y'] }),
  row('b', { category: 'lab', ongoing: false, tags: ['y'] }),
  row('c', { category: 'service', draft: true, ongoing: false }),
];

const draft: Condition = { facet: 'status', value: 'draft' };
const lab: Condition = { facet: 'category', value: 'lab' };
const service: Condition = { facet: 'category', value: 'service' };

function slugs(picked: Condition[], query = '') {
  return filterRows(rows, { picked, query }).map(({ slug }) => slug);
}

test('conditions of one facet widen the list and other facets narrow it', () => {
  expect(slugs([])).toEqual(['a', 'b', 'c']);
  expect(slugs([lab, service])).toEqual(['a', 'b', 'c']);
  expect(slugs([lab, service, draft])).toEqual(['a', 'c']);
  expect(slugs([{ facet: 'progress', value: 'done' }], ' B ')).toEqual(['b']);
  expect(slugs([{ facet: 'tag', value: 'x' }])).toEqual(['a']);
});

test('a count ignores the other choices of its own facet', () => {
  expect(countOf(rows, { picked: [lab, draft], query: '' }, service)).toBe(1);
  expect(countOf(rows, { picked: [lab, draft], query: '' }, lab)).toBe(1);
});

test('choosing a condition twice removes it', () => {
  expect(toggle(toggle(noFilter, draft), draft)).toEqual(noFilter);
});

test('blank search text is not a filter', () => {
  expect(isFiltered({ picked: [], query: '  ' })).toBe(false);
  expect(isFiltered({ picked: [draft], query: '' })).toBe(true);
});
