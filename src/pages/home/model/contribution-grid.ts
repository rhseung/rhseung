import type { Contribution } from '@/shared/db';
import { Temporal } from '@/shared/lib/temporal';

export const weeks = 53;
export const phoneWeeks = 26;

export type Cell = Contribution | 'future';

export function contributionGrid(days: Contribution[]) {
  const last = days.at(-1);
  if (!last) {
    return {
      cells: Array.from({ length: weeks * 7 }, (): Cell => ({ count: 0, date: '', level: 0 })),
      end: undefined,
    };
  }
  const end = Temporal.PlainDate.from(last.date);
  const endRow = end.dayOfWeek % 7;
  const start = end.subtract({ days: (weeks - 1) * 7 + endRow });
  const byDate = new Map(days.map((day) => [day.date, day]));
  const cells = Array.from({ length: weeks * 7 }, (_, index): Cell => {
    const date = start.add({ days: index });
    if (Temporal.PlainDate.compare(date, end) > 0) {
      return 'future';
    }
    const key = date.toString();
    return byDate.get(key) ?? { count: 0, date: key, level: 0 };
  });
  return { cells, end };
}

export function monthsEnding(end: Temporal.PlainDate | undefined) {
  if (!end) {
    return [];
  }
  const last = end.toPlainYearMonth();
  return Array.from({ length: 12 }, (_, index) => last.subtract({ months: 11 - index }));
}
