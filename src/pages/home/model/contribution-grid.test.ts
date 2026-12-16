import { expect, test } from 'vite-plus/test';
import type { Contribution } from '@/shared/db';
import { Temporal } from '@/shared/lib/temporal';
import { contributionGrid, monthsEnding, weeks } from './contribution-grid';

function year(end: string): Contribution[] {
  const last = Temporal.PlainDate.from(end);
  return Array.from({ length: 365 }, (_, index) => ({
    count: index,
    date: last.subtract({ days: 364 - index }).toString(),
    level: 1,
  }));
}

test('the grid is 53 week columns of seven days, Sunday on top', () => {
  const { cells } = contributionGrid(year('2026-12-17'));
  expect(cells).toHaveLength(weeks * 7);
  const [first] = cells;
  const firstDate = first === undefined || first === 'future' ? '' : first.date;
  expect(Temporal.PlainDate.from(firstDate).dayOfWeek).toBe(7);
});

test('the last day sits on its own weekday row and the rest of that week is left blank', () => {
  const { cells } = contributionGrid(year('2026-12-17'));
  const lastWeek = cells.slice(-7);
  expect(lastWeek.slice(0, 5).every((cell) => cell !== 'future')).toBe(true);
  expect(lastWeek[4]).toMatchObject({ date: '2026-12-17' });
  expect(lastWeek.slice(5)).toEqual(['future', 'future']);
});

test('without data the graph keeps its shape with empty days and no month labels', () => {
  const { cells, end } = contributionGrid([]);
  expect(monthsEnding(end)).toEqual([]);
  expect(cells).toHaveLength(weeks * 7);
  expect(cells.every((cell) => cell !== 'future' && cell.level === 0)).toBe(true);
});

test('month labels run from eleven months back to the last month', () => {
  const months = monthsEnding(Temporal.PlainDate.from('2026-12-17')).map(String);
  expect(months[0]).toBe('2026-01');
  expect(months.at(-1)).toBe('2026-12');
});
