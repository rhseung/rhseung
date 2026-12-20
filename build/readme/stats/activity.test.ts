import { describe, expect, test } from 'vite-plus/test';
import { sumActivity } from './activity';

const year = (value: number, commits: number) => ({
  commits,
  issues: 0,
  pullRequests: commits,
  reviews: 0,
  year: value,
});

describe('sumActivity', () => {
  test('adds every year together', () => {
    expect(sumActivity([year(2026, 3), year(2025, 2)])).toEqual({
      commits: 5,
      issues: 0,
      pullRequests: 5,
      reviews: 0,
      since: 2025,
    });
  });

  test('starts from the first year with any contribution', () => {
    expect(sumActivity([year(2026, 1), year(2020, 1), year(2019, 0)]).since).toBe(2020);
  });

  test('has no start year without contributions', () => {
    expect(sumActivity([year(2019, 0)]).since).toBeNull();
  });
});
