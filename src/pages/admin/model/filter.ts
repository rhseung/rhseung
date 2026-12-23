import type { AdminRow } from './rows';

export interface RowFilter {
  category: string;
  drafts: boolean;
  query: string;
}

export const noFilter: RowFilter = { category: '', drafts: false, query: '' };

export function isFiltered({ category, drafts, query }: RowFilter) {
  return category !== '' || drafts || query.trim() !== '';
}

export function filterRows(rows: AdminRow[], { category, drafts, query }: RowFilter) {
  const words = query.trim().toLowerCase();
  return rows.filter(
    (row) =>
      (category === '' || row.category === category) &&
      (!drafts || row.draft) &&
      `${row.title} ${row.summary} ${row.note} ${row.slug}`.toLowerCase().includes(words),
  );
}
