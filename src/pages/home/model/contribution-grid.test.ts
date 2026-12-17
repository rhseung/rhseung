import { expect, test } from 'vite-plus/test';
import type { Contribution } from '@/shared/db';
import { Temporal } from '@/shared/lib/temporal';
import { contributionGrid, monthsEnding, heatOf, weeks } from './contribution-grid';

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
  expect(cells.every((cell) => cell !== 'future' && cell.heat === undefined)).toBe(true);
});

test('month labels run from eleven months back to the last month', () => {
  const months = monthsEnding(Temporal.PlainDate.from('2026-12-17')).map(String);
  expect(months[0]).toBe('2026-01');
  expect(months.at(-1)).toBe('2026-12');
});

test('heat grows with the log of the count, so busy days stay darkest without washing out the rest', () => {
  const days = [1, 4, 16, 64, 256].map((count, index) => ({
    count,
    date: `2026-12-0${String(index + 1)}`,
    level: 1 as const,
  }));
  expect(heatOf(days).map((day) => day.heat)).toEqual([0, 0.25, 0.5, 0.75, 1]);
});

test('days without contributions have no heat, and a single active count is the hottest', () => {
  const heats = heatOf([
    { count: 0, date: '2026-12-01', level: 0 },
    { count: 5, date: '2026-12-02', level: 1 },
  ]).map((day) => day.heat);
  expect(heats).toEqual([undefined, 1]);
});

test('totals cover the whole year and the six months a phone shows', () => {
  const { phoneTotal, total } = contributionGrid(year('2026-12-17'));
  expect(total).toBe(Array.from({ length: 365 }, (_, index) => index).reduce((a, b) => a + b, 0));
  expect(phoneTotal).toBeLessThan(total);
  expect(phoneTotal).toBeGreaterThan(0);
});
