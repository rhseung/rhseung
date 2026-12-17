import { expect, test } from 'vite-plus/test';
import { openMemory } from '@/shared/db/local.server';
import { listAdminContent } from '@/shared/db/queries';
import { awards, positions, posts } from '@/shared/db/schema';
import { Temporal } from '@/shared/lib/temporal';
import { adminOverview, adminRows, changedSince } from './rows';

function at(day: number) {
  return Temporal.Instant.from(`2026-12-${String(day).padStart(2, '0')}T00:00:00Z`);
}

async function content() {
  const { db } = openMemory();
  await db.insert(posts).values([
    { slug: 'old', title: 'old', updatedAt: at(1), wip: false },
    { slug: 'draft', title: 'draft', updatedAt: at(9), wip: true },
  ]);
  await db.insert(positions).values({
    kind: 'education',
    slug: 'school',
    start: { year: 2023 },
    text: {
      en: { achievements: [], org: 'School', role: 'Student' },
      ko: { achievements: [], org: '학교', role: '학생' },
    },
    updatedAt: at(5),
    wip: false,
  });
  await db.insert(awards).values({
    date: { month: 8, year: 2026 },
    slug: 'prize',
    text: { en: { issuer: 'Org', title: 'Prize' }, ko: { issuer: '기관', title: '상' } },
    updatedAt: at(3),
    wip: false,
  });
  return listAdminContent(db);
}

test('drafts are listed and flagged', async () => {
  const rows = adminRows('posts', await content());
  expect(rows.map((row) => [row.slug, row.draft])).toEqual([
    ['draft', true],
    ['old', false],
  ]);
});

test('career lists positions and awards together', async () => {
  expect(adminRows('career', await content()).map((row) => row.slug)).toEqual(['school', 'prize']);
});

test('the overview counts every kind and shows the latest edits across content kinds', async () => {
  const overview = adminOverview(await content(), 3);
  expect(overview.counts).toMatchObject({ career: 2, posts: 2, projects: 0 });
  expect(overview.recent.map((row) => `${row.kind}/${row.slug}`)).toEqual([
    'posts/draft',
    'career/school',
    'career/prize',
  ]);
});

test('edits after the last build count as changes the site does not show yet', async () => {
  const loaded = await content();
  expect(changedSince(loaded, at(4))).toBe(2);
  expect(changedSince(loaded, at(9))).toBe(0);
});
