import { describe, expect, test } from 'vite-plus/test';
import { repositoriesPage, toRepositoriesPage, toYearTallies, yearTallies } from './parse';

const tally = (commits: number) => ({
  totalCommitContributions: commits,
  totalIssueContributions: 1,
  totalPullRequestContributions: 2,
  totalPullRequestReviewContributions: 3,
});

const page = (hasNextPage: boolean) =>
  repositoriesPage.parse({
    data: {
      user: {
        repositories: {
          nodes: [{ languages: { edges: [{ node: { color: null, name: 'TeX' }, size: 10 }] } }],
          pageInfo: { endCursor: 'next', hasNextPage },
        },
      },
    },
  });

describe('toYearTallies', () => {
  test('reads each requested year from its alias', () => {
    const body = yearTallies.parse({ data: { user: { y2025: tally(5), y2026: tally(7) } } });
    expect(toYearTallies(body, [2026, 2025])).toEqual([
      { commits: 7, issues: 1, pullRequests: 2, reviews: 3, year: 2026 },
      { commits: 5, issues: 1, pullRequests: 2, reviews: 3, year: 2025 },
    ]);
  });

  test('fails when a requested year is missing', () => {
    expect(() => toYearTallies(yearTallies.parse({ data: { user: {} } }), [2026])).toThrow('2026');
  });
});

describe('toRepositoriesPage', () => {
  test('returns the cursor only while more pages remain', () => {
    expect(toRepositoriesPage(page(true))).toEqual({
      next: 'next',
      repositories: [[{ bytes: 10, color: null, name: 'TeX' }]],
    });
    expect(toRepositoriesPage(page(false)).next).toBeNull();
  });
});
