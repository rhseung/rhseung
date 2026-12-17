import type { Contribution } from '@/shared/db';
import { Temporal } from '@/shared/lib/temporal';

export const weeks = 53;
export const phoneWeeks = 26;

export interface Day {
  count: number;
  date: string;
  heat: number | undefined;
}

export type Cell = Day | 'future';

export function heatOf(days: Contribution[]): Day[] {
  const max = Math.max(0, ...days.map((day) => day.count));
  return days.map(({ count, date }) => ({
    count,
    date,
    heat: count <= 0 ? undefined : max > 1 ? Math.log(count) / Math.log(max) : 1,
  }));
}

function sum(cells: Cell[]) {
  return cells.reduce((total, cell) => total + (cell === 'future' ? 0 : cell.count), 0);
}

export function contributionGrid(days: Contribution[]) {
  const last = days.at(-1);
  if (!last) {
    return {
      cells: Array.from({ length: weeks * 7 }, (): Cell => ({
        count: 0,
        date: '',
        heat: undefined,
      })),
      end: undefined,
      phoneTotal: 0,
      total: 0,
    };
  }
  const end = Temporal.PlainDate.from(last.date);
  const endRow = end.dayOfWeek % 7;
  const start = end.subtract({ days: (weeks - 1) * 7 + endRow });
  const byDate = new Map(heatOf(days).map((day) => [day.date, day]));
  const cells = Array.from({ length: weeks * 7 }, (_, index): Cell => {
    const date = start.add({ days: index });
    if (Temporal.PlainDate.compare(date, end) > 0) {
      return 'future';
    }
    const key = date.toString();
    return byDate.get(key) ?? { count: 0, date: key, heat: undefined };
  });
  return {
    cells,
    end,
    phoneTotal: sum(cells.slice((weeks - phoneWeeks) * 7)),
    total: sum(cells),
  };
}

export function monthsEnding(end: Temporal.PlainDate | undefined) {
  if (!end) {
    return [];
  }
  const last = end.toPlainYearMonth();
  return Array.from({ length: 12 }, (_, index) => last.subtract({ months: 11 - index }));
}
