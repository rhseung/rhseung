import { expect, test } from 'vite-plus/test';
import type { Award, PostEntry, Project } from '@/shared/db';
import { Temporal } from '@/shared/lib/temporal';
import { recentEntries } from './recent';

const now = Temporal.Instant.from('2026-01-01T00:00:00Z');
function both<T>(value: T) {
  return { en: value, ko: value };
}

const post = (slug: string, at: string): PostEntry => ({
  createdAt: now,
  minutes: 1,
  publishedAt: Temporal.Instant.from(at),
  slug,
  summary: '',
  tags: [],
  title: slug,
  updatedAt: now,
  wip: false,
});

const project = (slug: string, year: number, month?: number): Project => ({
  body: {},
  category: 'lab',
  cover: null,
  createdAt: now,
  end: null,
  links: [],
  pinned: false,
  progress: 'done',
  slug,
  start: month === undefined ? { year } : { month, year },
  summary: both(''),
  title: both(slug),
  updatedAt: now,
  wip: false,
});

const award = (slug: string, year: number, month: number): Award => ({
  createdAt: now,
  date: { month, year },
  slug,
  text: both({ issuer: 'GIST', title: slug }),
  updatedAt: now,
  wip: false,
});

test('posts, projects and awards share one newest-first timeline', () => {
  const entries = recentEntries(
    {
      awards: [award('prize', 2026, 6)],
      posts: [post('hello', '2026-08-30T00:00:00Z')],
      projects: [project('renderer', 2026, 3), project('old', 2024)],
    },
    'ko',
  );
  expect(entries.map((entry) => `${entry.kind}:${entry.slug}`)).toEqual([
    'post:hello',
    'award:prize',
    'project:renderer',
    'project:old',
  ]);
});

test('a post published late in UTC is dated by the Korean calendar day', () => {
  const [entry] = recentEntries(
    { awards: [], posts: [post('late', '2026-08-30T15:30:00Z')], projects: [] },
    'ko',
  );
  expect(entry?.date).toBe('2026.08.31');
});

test('a month-only date sorts before any day in that month', () => {
  const entries = recentEntries(
    {
      awards: [],
      posts: [post('first-day', '2026-03-01T00:00:00Z')],
      projects: [project('march', 2026, 3)],
    },
    'ko',
  );
  expect(entries.map((entry) => entry.slug)).toEqual(['first-day', 'march']);
});

test('only the newest entries are kept', () => {
  const projects = Array.from({ length: 9 }, (_, index) =>
    project(`p${String(index)}`, 2020 + index),
  );
  expect(recentEntries({ awards: [], posts: [], projects }, 'ko', 6)).toHaveLength(6);
});
