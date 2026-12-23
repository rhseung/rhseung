import type { AdminRow } from '../rows';

export const facetIds = ['status', 'progress', 'category', 'tag'] as const;
export type FacetId = (typeof facetIds)[number];

export interface Condition {
  facet: FacetId;
  value: string;
}

export interface RowFilter {
  picked: Condition[];
  query: string;
}

export const noFilter: RowFilter = { picked: [], query: '' };

const valuesOf: Record<FacetId, (row: AdminRow) => string[]> = {
  category: ({ category }) => (category ? [category] : []),
  progress: ({ ongoing }) => (ongoing === undefined ? [] : [ongoing ? 'ongoing' : 'done']),
  status: ({ draft }) => [draft ? 'draft' : 'public'],
  tag: ({ tags = [] }) => tags,
};

export function isFiltered({ picked, query }: RowFilter) {
  return picked.length > 0 || query.trim() !== '';
}

export function isPicked({ picked }: RowFilter, { facet, value }: Condition) {
  return picked.some((each) => each.facet === facet && each.value === value);
}

export function toggle(filter: RowFilter, condition: Condition): RowFilter {
  const { facet, value } = condition;
  return {
    ...filter,
    picked: isPicked(filter, condition)
      ? filter.picked.filter((each) => each.facet !== facet || each.value !== value)
      : [...filter.picked, condition],
  };
}

export function filterRows(rows: AdminRow[], { picked, query }: RowFilter) {
  const words = query.trim().toLowerCase();
  return rows.filter(
    (row) =>
      `${row.title} ${row.summary} ${row.note} ${row.slug}`.toLowerCase().includes(words) &&
      facetIds.every((facet) => {
        const wanted = picked.filter((each) => each.facet === facet);
        const values = valuesOf[facet](row);
        return wanted.length === 0 || wanted.some(({ value }) => values.includes(value));
      }),
  );
}

export function countOf(rows: AdminRow[], filter: RowFilter, condition: Condition) {
  const others = filter.picked.filter(({ facet }) => facet !== condition.facet);
  return filterRows(rows, { ...filter, picked: [...others, condition] }).length;
}
