import type { AdminContent } from '@/shared/db';
import { m } from '@/shared/i18n';
import { splitOrg } from '@/shared/lib/org';
import {
  dayLabel,
  isOngoing,
  periodLabel,
  siteTimeZone,
  yearMonthLabel,
} from '@/shared/lib/period';
import type { Temporal } from '@/shared/lib/temporal';
import type { AdminKindId } from './kinds';
import type { CareerType } from './record';
import { taxonomyOf } from './taxonomy/content';
import type { TaxonomyItem } from './taxonomy/item';

export interface AdminRow {
  category?: string;
  date: string;
  draft: boolean;
  note: string;
  ongoing?: boolean;
  org?: { logo: string | null; name: string };
  slug: string;
  summary: string;
  tags?: string[];
  title: string;
  type?: CareerType;
  updated: number;
  year: number;
}

export interface AdminList {
  categories: TaxonomyItem[];
  rows: AdminRow[];
}

function epoch(instant: Temporal.Instant) {
  return instant.epochMilliseconds;
}

function yearOf(instant: Temporal.Instant) {
  return instant.toZonedDateTimeISO(siteTimeZone).year;
}

function career(content: AdminContent): AdminRow[] {
  const positions = content.positions.map((item) => ({
    date: periodLabel(item.start, item.end, {
      ongoing: !item.end,
      planned: m.period_planned(),
      present: m.period_current(),
    }),
    draft: item.wip,
    note: item.text.ko.role,
    ongoing: item.kind === 'experience' && isOngoing(item.end),
    org: { logo: item.logo, name: splitOrg(item.text.ko.org).name },
    slug: item.slug,
    summary: item.text.ko.org,
    title: item.text.ko.role,
    type: item.kind,
    updated: epoch(item.updatedAt),
    year: item.start.year,
  }));
  const awards = content.awards.map((item) => ({
    date: yearMonthLabel(item.date),
    draft: item.wip,
    note: '',
    slug: item.slug,
    summary: item.text.ko.issuer,
    title: item.text.ko.title,
    type: 'awards' as const,
    updated: epoch(item.updatedAt),
    year: item.date.year,
  }));
  return [...positions, ...awards];
}

export function adminRows(kind: AdminKindId, content: AdminContent): AdminRow[] {
  switch (kind) {
    case 'career': {
      return career(content);
    }
    case 'notes':
    case 'posts': {
      return content[kind].map((item) => ({
        date: item.publishedAt ? dayLabel(item.publishedAt) : '',
        draft: item.wip,
        note: item.tags.join(', '),
        slug: item.slug,
        summary: item.summary,
        tags: item.tags,
        title: item.title,
        updated: epoch(item.updatedAt),
        year: yearOf(item.publishedAt ?? item.updatedAt),
      }));
    }
    case 'projects': {
      return content.projects.map((item) => ({
        category: item.category,
        date: periodLabel(item.start, item.end, {
          ongoing: item.progress === 'in-progress',
          present: m.period_present(),
        }),
        draft: item.wip,
        note: content.categories.find(({ slug }) => slug === item.category)?.label.ko ?? '',
        ongoing: item.progress === 'in-progress',
        slug: item.slug,
        summary: item.summary.ko,
        title: item.title.ko,
        updated: epoch(item.updatedAt),
        year: item.start.year,
      }));
    }
    case 'research': {
      return content.research.map((item) => ({
        date: periodLabel(item.start, item.end, {
          ongoing: !item.end,
          planned: m.period_planned(),
          present: m.period_current(),
        }),
        draft: item.wip,
        note: item.text.ko.org,
        ongoing: isOngoing(item.end),
        slug: item.slug,
        summary: item.text.ko.summary,
        title: item.text.ko.title,
        updated: epoch(item.updatedAt),
        year: item.start.year,
      }));
    }
  }
}

export function adminList(kind: AdminKindId, content: AdminContent): AdminList {
  return {
    categories: kind === 'projects' ? taxonomyOf(content).categories : [],
    rows: adminRows(kind, content),
  };
}
