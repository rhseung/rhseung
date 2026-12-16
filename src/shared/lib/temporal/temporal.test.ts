import { describe, expect, test } from 'vite-plus/test';
import { Temporal } from '.';

describe('Temporal', () => {
  test('formats a plain date in each site locale', () => {
    const date = Temporal.PlainDate.from('2026-12-16');
    const options = { day: 'numeric', month: 'long', year: 'numeric' } as const;
    expect(date.toLocaleString('ko', options)).toBe('2026년 12월 16일');
    expect(date.toLocaleString('en', options)).toBe('December 16, 2026');
  });

  test('measures a career period in whole months', () => {
    const start = Temporal.PlainYearMonth.from('2024-03');
    const end = Temporal.PlainYearMonth.from('2025-02');
    expect(start.until(end, { largestUnit: 'months' }).months).toBe(11);
  });
});
