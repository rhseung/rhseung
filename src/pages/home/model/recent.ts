import type { Award, PostEntry, Project, YearMonth } from '@/shared/db';
import type { Locale } from '@/shared/i18n';
import { dayLabel, siteTimeZone, yearMonthLabel } from '@/shared/lib/period';

export type RecentKind = 'award' | 'post' | 'project';

export interface RecentEntry {
  date: string;
  key: string;
  kind: RecentKind;
  slug: string;
  summary: string;
  title: string;
}

function monthKey({ month, year }: YearMonth) {
  return `${String(year)}-${String(month ?? 0).padStart(2, '0')}-00`;
}

export function recentEntries(
  { awards, posts, projects }: { awards: Award[]; posts: PostEntry[]; projects: Project[] },
  locale: Locale,
  limit = 6,
) {
  const entries: RecentEntry[] = [
    ...posts.flatMap((post): RecentEntry[] =>
      post.publishedAt
        ? [
            {
              date: dayLabel(post.publishedAt),
              key: post.publishedAt.toZonedDateTimeISO(siteTimeZone).toPlainDate().toString(),
              kind: 'post',
              slug: post.slug,
              summary: post.summary,
              title: post.title,
            },
          ]
        : [],
    ),
    ...projects.map((project): RecentEntry => ({
      date: yearMonthLabel(project.start),
      key: monthKey(project.start),
      kind: 'project',
      slug: project.slug,
      summary: project.summary[locale],
      title: project.title[locale],
    })),
    ...awards.map((award): RecentEntry => ({
      date: yearMonthLabel(award.date),
      key: monthKey(award.date),
      kind: 'award',
      slug: award.slug,
      summary: award.text[locale].issuer,
      title: award.text[locale].title,
    })),
  ];
  return entries.toSorted((a, b) => b.key.localeCompare(a.key)).slice(0, limit);
}
