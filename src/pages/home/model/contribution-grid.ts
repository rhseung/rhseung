import type { Contribution } from '@/shared/db';
import { Temporal } from '@/shared/lib/temporal';

export const weeks = 53;
export const phoneWeeks = 26;

export type Cell = Contribution | 'future';

function quantile(sorted: number[], fraction: number) {
  return sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * fraction))] ?? 0;
}

export function rankLevels(days: Contribution[]): Contribution[] {
  const active = days
    .flatMap((day) => (day.count > 0 ? [day.count] : []))
    .toSorted((a, b) => a - b);
  const cuts = [quantile(active, 0.25), quantile(active, 0.5), quantile(active, 0.75)];
  return days.map((day) => {
    if (day.count <= 0) {
      return { ...day, level: 0 };
    }
    const above = cuts.filter((cut) => day.count > cut).length;
    return { ...day, level: above === 0 ? 1 : above === 1 ? 2 : above === 2 ? 3 : 4 };
  });
}

function sum(cells: Cell[]) {
  return cells.reduce((total, cell) => total + (cell === 'future' ? 0 : cell.count), 0);
}

export function contributionGrid(days: Contribution[]) {
  const last = days.at(-1);
  if (!last) {
    return {
      cells: Array.from({ length: weeks * 7 }, (): Cell => ({ count: 0, date: '', level: 0 })),
      end: undefined,
      phoneTotal: 0,
      total: 0,
    };
  }
  const end = Temporal.PlainDate.from(last.date);
  const endRow = end.dayOfWeek % 7;
  const start = end.subtract({ days: (weeks - 1) * 7 + endRow });
  const byDate = new Map(rankLevels(days).map((day) => [day.date, day]));
  const cells = Array.from({ length: weeks * 7 }, (_, index): Cell => {
    const date = start.add({ days: index });
    if (Temporal.PlainDate.compare(date, end) > 0) {
      return 'future';
    }
    const key = date.toString();
    return byDate.get(key) ?? { count: 0, date: key, level: 0 };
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
