import { expect, test } from 'vite-plus/test';
import type { Project } from '@/shared/db';
import { Temporal } from '@/shared/lib/temporal';
import { groupByYear, matchesQuery } from './project-list';

const now = Temporal.Instant.from('2026-01-01T00:00:00Z');

function project(slug: string, year: number, title = slug, summary = ''): Project {
  return {
    awards: [],
    body: {},
    category: 'lab',
    cover: null,
    createdAt: now,
    end: null,
    links: {},
    progress: 'done',
    slug,
    start: { month: 1, year },
    summary: { en: summary, ko: summary },
    title: { en: title, ko: title },
    updatedAt: now,
    wip: false,
  };
}

test('consecutive projects of the same start year share a group', () => {
  const groups = groupByYear([project('a', 2026), project('b', 2026), project('c', 2025)]);
  expect(groups.map((group) => [group.year, group.items.map((item) => item.slug)])).toEqual([
    [2026, ['a', 'b']],
    [2025, ['c']],
  ]);
});

test('the query matches title or summary in the current locale, ignoring case', () => {
  const renderer = project('renderer', 2026, 'Renderer', 'A WebGL path tracer');
  expect(matchesQuery(renderer, 'webgl', 'ko')).toBe(true);
  expect(matchesQuery(renderer, 'render', 'en')).toBe(true);
  expect(matchesQuery(renderer, 'rust', 'ko')).toBe(false);
  expect(matchesQuery(renderer, '  ', 'ko')).toBe(true);
});
