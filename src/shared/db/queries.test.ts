import { beforeEach, expect, test } from 'vite-plus/test';
import { Temporal } from '../lib/temporal';
import type { Database } from './database';
import { openMemory } from './local.server';
import { getProject, listAdminContent, listAwards, listPosts, listProjects } from './queries';
import { awards, posts, projects } from './schema';

let db: Database;

const title = { en: 'en', ko: 'ko' };
const summary = { en: '', ko: '' };

beforeEach(() => {
  db = openMemory().db;
});

test('wip projects stay hidden and the rest are listed pinned first, then newest start first', async () => {
  await db.insert(projects).values([
    {
      category: 'lab',
      pinned: true,
      progress: 'done',
      slug: 'pinned',
      start: { year: 2020 },
      summary,
      title,
      wip: false,
    },
    {
      category: 'lab',
      progress: 'done',
      slug: 'old',
      start: { month: 3, year: 2024 },
      summary,
      title,
      wip: false,
    },
    {
      category: 'lab',
      progress: 'in-progress',
      slug: 'new',
      start: { month: 1, year: 2026 },
      summary,
      title,
      wip: false,
    },
    {
      category: 'lab',
      progress: 'in-progress',
      slug: 'secret',
      start: { year: 2026 },
      summary,
      title,
      wip: true,
    },
  ]);
  expect((await listProjects(db)).map((project) => project.slug)).toEqual(['pinned', 'new', 'old']);
  expect(await getProject(db, 'secret')).toBeUndefined();
});

test('year-month columns round-trip with and without a month', async () => {
  const awardText = { en: { issuer: 'x', title: 'a' }, ko: { issuer: 'x', title: 'a' } };
  await db.insert(awards).values([
    { date: { year: 2025 }, slug: 'year-only', text: awardText, wip: false },
    { date: { month: 11, year: 2025 }, slug: 'with-month', text: awardText, wip: false },
  ]);
  const dates = Object.fromEntries((await listAwards(db)).map((award) => [award.slug, award.date]));
  expect(dates).toEqual({ 'with-month': { month: 11, year: 2025 }, 'year-only': { year: 2025 } });
});

test('instants come back as Temporal.Instant', async () => {
  const publishedAt = Temporal.Instant.from('2026-08-30T15:00:00Z');
  await db.insert(posts).values({ publishedAt, slug: 'p', title: 'P', wip: false });
  const [post] = await listPosts(db);
  expect(post?.publishedAt?.equals(publishedAt)).toBe(true);
  expect(post?.createdAt).toBeInstanceOf(Temporal.Instant);
});

test('the admin content lists drafts too', async () => {
  await db.insert(posts).values([
    { slug: 'draft', title: 'draft', wip: true },
    { slug: 'public', title: 'public', wip: false },
  ]);
  const content = await listAdminContent(db);
  expect(content.posts.map((post) => post.slug).toSorted()).toEqual(['draft', 'public']);
});
