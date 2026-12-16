import { expect, test } from 'vite-plus/test';
import { parseContributions } from './contributions';

test('upstream days become date, count and level, and malformed days are skipped', () => {
  expect(
    parseContributions({
      contributions: [
        { count: 2, date: '2026-12-01', level: 1 },
        { count: 1, date: '2026-12-02', level: 9 },
        { date: '2026-12-03' },
      ],
      total: { lastYear: 2 },
    }),
  ).toEqual([{ count: 2, date: '2026-12-01', level: 1 }]);
});

test('a response without the contributions list is an error, not an empty year', () => {
  expect(() => parseContributions({ error: 'rate limited' })).toThrow('unexpected response');
});
