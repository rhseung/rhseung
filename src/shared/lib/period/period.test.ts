import { expect, test } from 'vite-plus/test';
import { periodLabel, yearMonthLabel } from '.';

const present = '진행 중';

test('year-months use a dot and two-digit months', () => {
  expect(yearMonthLabel({ month: 3, year: 2026 })).toBe('2026.03');
  expect(yearMonthLabel({ year: 2025 })).toBe('2025');
});

test('a period collapses when it starts and ends in the same month', () => {
  expect(
    periodLabel({ month: 3, year: 2026 }, { month: 3, year: 2026 }, { ongoing: false, present }),
  ).toBe('2026.03');
});

test('an open period reads as ongoing only when it is', () => {
  expect(periodLabel({ month: 8, year: 2026 }, null, { ongoing: true, present })).toBe(
    '2026.08 - 진행 중',
  );
  expect(periodLabel({ month: 8, year: 2026 }, null, { ongoing: false, present })).toBe('2026.08');
});
