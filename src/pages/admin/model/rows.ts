import type { AdminContent } from '@/shared/db';
import { m } from '@/shared/i18n';
import { dayLabel, periodLabel } from '@/shared/lib/period';
import type { Temporal } from '@/shared/lib/temporal';
import type { AdminKindId } from './kinds';
import { adminKindIds } from './kinds';

export interface AdminRow {
  cover?: string;
  date: string;
  draft: boolean;
  meta: string;
  ongoing?: boolean;
  slug: string;
  summary: string;
  title: string;
  updated: number;
  year?: number;
}

function epoch(instant: Temporal.Instant) {
  return instant.epochMilliseconds;
}

function published(instant: Temporal.Instant | null) {
  return instant
    ? {
        date: dayLabel(instant),
        year: instant.toZonedDateTimeISO('Asia/Seoul').year,
      }
    : { date: '' };
}

function career(content: AdminContent): AdminRow[] {
  const positions = content.positions.map((item) => ({
    date: periodLabel(item.start, item.end, { ongoing: !item.end, present: m.period_current() }),
    draft: item.wip,
    meta: item.kind === 'education' ? m.admin_education() : m.admin_experience(),
    slug: item.slug,
    summary: item.text.ko.org,
    title: item.text.ko.role,
    updated: epoch(item.updatedAt),
    year: item.start.year,
  }));
  const awards = content.awards.map((item) => ({
    date: periodLabel(item.date, item.date, { ongoing: false, present: '' }),
    draft: item.wip,
    meta: item.text.ko.issuer,
    slug: item.slug,
    summary: item.text.ko.summary ?? '',
    title: item.text.ko.title,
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
    case 'categories': {
      return content.categories.map((item) => ({
        date: '',
        draft: false,
        meta: String(content.projects.filter((project) => project.category === item.slug).length),
        slug: item.slug,
        summary: item.label.en,
        title: item.label.ko,
        updated: epoch(item.updatedAt),
      }));
    }
    case 'link-kinds': {
      return content.linkKinds.map((item) => ({
        date: '',
        draft: false,
        meta: '',
        slug: item.slug,
        summary: item.label.en,
        title: item.label.ko,
        updated: epoch(item.updatedAt),
      }));
    }
    case 'notes':
    case 'posts': {
      return content[kind].map((item) => ({
        ...published(item.publishedAt),
        draft: item.wip,
        meta: item.tags.join(', '),
        slug: item.slug,
        summary: item.summary,
        title: item.title,
        updated: epoch(item.updatedAt),
      }));
    }
    case 'projects': {
      return content.projects.map((item) => ({
        ...(item.cover ? { cover: item.cover } : null),
        date: periodLabel(item.start, item.end, {
          ongoing: item.progress === 'in-progress',
          present: m.period_present(),
        }),
        draft: item.wip,
        meta:
          content.categories.find((category) => category.slug === item.category)?.label.ko ?? '',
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
          present: m.period_current(),
        }),
        draft: item.wip,
        meta: item.text.ko.org,
        slug: item.slug,
        summary: item.text.ko.summary,
        title: item.text.ko.title,
        updated: epoch(item.updatedAt),
        year: item.start.year,
      }));
    }
  }
}

export interface AdminOverview {
  counts: Partial<Record<AdminKindId, number>>;
  recent: (AdminRow & { kind: AdminKindId })[];
}

export function adminOverview(content: AdminContent, recent = 5): AdminOverview {
  const rows = adminKindIds.map((kind) => [kind, adminRows(kind, content)] as const);
  return {
    counts: Object.fromEntries(rows.map(([kind, list]) => [kind, list.length])),
    recent: rows
      .filter(([kind]) => kind !== 'categories' && kind !== 'link-kinds')
      .flatMap(([kind, list]) => list.map((row) => ({ ...row, kind })))
      .toSorted((a, b) => b.updated - a.updated)
      .slice(0, recent),
  };
}
