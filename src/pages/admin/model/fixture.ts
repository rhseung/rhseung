import { openMemory } from '@/shared/db/local.server';
import { listAdminContent } from '@/shared/db/queries';
import { awards, positions, posts } from '@/shared/db/schema';
import { Temporal } from '@/shared/lib/temporal';

export function at(day: number) {
  return Temporal.Instant.from(`2026-12-${String(day).padStart(2, '0')}T00:00:00Z`);
}

export async function content() {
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
