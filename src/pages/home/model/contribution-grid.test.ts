import { expect, test } from 'vite-plus/test';
import type { Contribution } from '@/shared/db';
import { Temporal } from '@/shared/lib/temporal';
import { contributionGrid, monthsEnding, rankLevels, weeks } from './contribution-grid';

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

test('a few very busy days do not push every other active day into the lowest level', () => {
  const days = [1, 2, 3, 4, 5, 6, 7, 8, 200, 300].map((count, index) => ({
    count,
    date: `2026-12-${String(index + 1).padStart(2, '0')}`,
    level: 1 as const,
  }));
  expect(rankLevels(days).map((day) => day.level)).toEqual([1, 1, 1, 2, 2, 2, 3, 3, 4, 4]);
});

test('days without contributions stay at level zero', () => {
  expect(rankLevels([{ count: 0, date: '2026-12-01', level: 2 }])[0]?.level).toBe(0);
});

test('totals cover the whole year and the six months a phone shows', () => {
  const { phoneTotal, total } = contributionGrid(year('2026-12-17'));
  expect(total).toBe(Array.from({ length: 365 }, (_, index) => index).reduce((a, b) => a + b, 0));
  expect(phoneTotal).toBeLessThan(total);
  expect(phoneTotal).toBeGreaterThan(0);
});
