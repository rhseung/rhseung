import { expect, test } from 'vite-plus/test';
import type { Project } from '@/shared/db';
import { Temporal } from '@/shared/lib/temporal';
import { groupByYear, matchesQuery } from './project-list';

const now = Temporal.Instant.from('2026-01-01T00:00:00Z');

function project(slug: string, year: number, title = slug, stack: string[] = []): Project {
  return {
    awards: [],
    body: {},
    category: 'lab',
    cover: null,
    createdAt: now,
    end: null,
    links: {},
    slug,
    stack,
    start: { month: 1, year },
    state: 'published',
    status: 'shipped',
    text: { en: { summary: '', title }, ko: { summary: '', title } },
    updatedAt: now,
  };
}

test('consecutive projects of the same start year share a group', () => {
  const groups = groupByYear([project('a', 2026), project('b', 2026), project('c', 2025)]);
  expect(groups.map((group) => [group.year, group.items.map((item) => item.slug)])).toEqual([
    [2026, ['a', 'b']],
    [2025, ['c']],
  ]);
});

test('the query matches title, summary or stack in the current locale, ignoring case', () => {
  const renderer = project('renderer', 2026, 'Renderer', ['WebGL', 'TypeScript']);
  expect(matchesQuery(renderer, 'webgl', 'ko')).toBe(true);
  expect(matchesQuery(renderer, 'render', 'en')).toBe(true);
  expect(matchesQuery(renderer, 'rust', 'ko')).toBe(false);
  expect(matchesQuery(renderer, '  ', 'ko')).toBe(true);
});
