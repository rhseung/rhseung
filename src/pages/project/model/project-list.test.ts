import { expect, test } from 'vite-plus/test';
import type { Project } from '@/shared/db';
import { Temporal } from '@/shared/lib/temporal';
import { groupProjects, matchesQuery } from './project-list';

const now = Temporal.Instant.from('2026-01-01T00:00:00Z');

function project(
  slug: string,
  year: number,
  { pinned = false, summary = '', title = slug } = {},
): Project {
  return {
    awards: [],
    body: {},
    category: 'lab',
    cover: null,
    createdAt: now,
    end: null,
    links: {},
    pinned,
    progress: 'done',
    slug,
    start: { month: 1, year },
    summary: { en: summary, ko: summary },
    title: { en: title, ko: title },
    updatedAt: now,
    wip: false,
  };
}

function shape(projects: Project[]) {
  return groupProjects(projects).map((group) => [
    group.kind === 'pinned' ? 'pinned' : group.year,
    group.items.map((item) => item.slug),
  ]);
}

test('consecutive projects of the same start year share a group', () => {
  expect(shape([project('a', 2026), project('b', 2026), project('c', 2025)])).toEqual([
    [2026, ['a', 'b']],
    [2025, ['c']],
  ]);
});

test('pinned projects come first in their own group and keep the same order', () => {
  const projects = [
    project('a', 2026),
    project('b', 2025, { pinned: true }),
    project('c', 2025),
    project('d', 2024, { pinned: true }),
  ];
  expect(shape(projects)).toEqual([
    ['pinned', ['b', 'd']],
    [2026, ['a']],
    [2025, ['c']],
  ]);
});

test('the query matches title or summary in the current locale, ignoring case', () => {
  const renderer = project('renderer', 2026, { summary: 'A WebGL path tracer', title: 'Renderer' });
  expect(matchesQuery(renderer, 'webgl', 'ko')).toBe(true);
  expect(matchesQuery(renderer, 'render', 'en')).toBe(true);
  expect(matchesQuery(renderer, 'rust', 'ko')).toBe(false);
  expect(matchesQuery(renderer, '  ', 'ko')).toBe(true);
});
