import { beforeEach, expect, test } from 'vite-plus/test';
import { Temporal } from '../lib/temporal';
import type { Database } from './database';
import { openMemory } from './local.server';
import { getProject, listAwards, listPosts, listProjects } from './queries';
import { awards, posts, projects } from './schema';

let db: Database;

const text = { en: { summary: '', title: 'en' }, ko: { summary: '', title: 'ko' } };

beforeEach(() => {
  db = openMemory().db;
});

test('only published projects are listed, newest start first', async () => {
  await db.insert(projects).values([
    {
      category: 'lab',
      slug: 'old',
      start: { month: 3, year: 2024 },
      state: 'published',
      status: 'shipped',
      text,
    },
    {
      category: 'lab',
      slug: 'new',
      start: { month: 1, year: 2026 },
      state: 'published',
      status: 'active',
      text,
    },
    {
      category: 'lab',
      slug: 'secret',
      start: { year: 2026 },
      state: 'wip',
      status: 'active',
      text,
    },
  ]);
  expect((await listProjects(db)).map((project) => project.slug)).toEqual(['new', 'old']);
  expect(await getProject(db, 'secret')).toBeUndefined();
});

test('year-month columns round-trip with and without a month', async () => {
  const awardText = { en: { issuer: 'x', title: 'a' }, ko: { issuer: 'x', title: 'a' } };
  await db.insert(awards).values([
    { date: { year: 2025 }, slug: 'year-only', state: 'published', text: awardText },
    { date: { month: 11, year: 2025 }, slug: 'with-month', state: 'published', text: awardText },
  ]);
  const dates = Object.fromEntries((await listAwards(db)).map((award) => [award.slug, award.date]));
  expect(dates).toEqual({ 'with-month': { month: 11, year: 2025 }, 'year-only': { year: 2025 } });
});

test('instants come back as Temporal.Instant', async () => {
  const publishedAt = Temporal.Instant.from('2026-08-30T15:00:00Z');
  await db.insert(posts).values({ publishedAt, slug: 'p', state: 'published', title: 'P' });
  const [post] = await listPosts(db);
  expect(post?.publishedAt?.equals(publishedAt)).toBe(true);
  expect(post?.createdAt).toBeInstanceOf(Temporal.Instant);
});
