import type { AdminContent } from '@/shared/db';
import type { Temporal } from '@/shared/lib/temporal';
import type { AdminKindId } from './kinds';
import { adminKindIds } from './kinds';
import type { AdminRow } from './rows';
import { adminRows } from './rows';

export type RecentRow = AdminRow & { kind: AdminKindId };

export interface AdminOverview {
  counts: Partial<Record<AdminKindId, number>>;
  recent: RecentRow[];
}

export function changedSince(content: AdminContent, since: Temporal.Instant) {
  return adminKindIds
    .flatMap((kind) => adminRows(kind, content))
    .filter((row) => row.updated > since.epochMilliseconds).length;
}

export function adminOverview(content: AdminContent, recent = 5): AdminOverview {
  const rows = adminKindIds.map((kind) => [kind, adminRows(kind, content)] as const);
  return {
    counts: Object.fromEntries(rows.map(([kind, list]) => [kind, list.length])),
    recent: rows
      .flatMap(([kind, list]) => list.map((row) => ({ ...row, kind })))
      .toSorted((a, b) => b.updated - a.updated)
      .slice(0, recent),
  };
}
