import { describe, expect, test } from 'vite-plus/test';
import { keepLeading, voteByRepository } from './languages';

const typescript = { color: '#3178c6', name: 'TypeScript' };
const python = { color: '#3572A5', name: 'Python' };
const notebook = { color: '#DA5B0B', name: 'Jupyter Notebook' };

describe('voteByRepository', () => {
  test('gives every repository one vote however large it is', () => {
    const summary = voteByRepository([
      [{ ...notebook, bytes: 9_000_000 }],
      [{ ...typescript, bytes: 300 }],
    ]);
    expect(summary.shares).toEqual([
      { ...notebook, share: 0.5 },
      { ...typescript, share: 0.5 },
    ]);
  });

  test('splits a vote by bytes inside the repository', () => {
    const summary = voteByRepository([
      [
        { ...typescript, bytes: 300 },
        { ...python, bytes: 100 },
      ],
    ]);
    expect(summary.shares.map(({ share }) => share)).toEqual([0.75, 0.25]);
  });

  test('skips repositories without code', () => {
    const summary = voteByRepository([[], [{ ...python, bytes: 10 }]]);
    expect(summary.repositories).toBe(1);
    expect(summary.shares).toEqual([{ ...python, share: 1 }]);
  });
});

const share = (name: string, value: number) => ({ color: null, name, share: value });

describe('keepLeading', () => {
  test('folds languages past the limit into Other', () => {
    const kept = keepLeading([share('a', 0.4), share('b', 0.3), share('c', 0.2), share('d', 0.1)], {
      limit: 2,
      minimum: 0,
    });
    expect(kept.map(({ name }) => name)).toEqual(['a', 'b', 'Other']);
    expect(kept.at(-1)?.share).toBeCloseTo(0.3);
  });

  test('folds languages under the minimum into Other', () => {
    const kept = keepLeading([share('a', 0.98), share('b', 0.02)], { limit: 5, minimum: 0.03 });
    expect(kept.map(({ name }) => name)).toEqual(['a', 'Other']);
  });

  test('adds no Other when nothing is left over', () => {
    const kept = keepLeading([share('a', 0.6), share('b', 0.4)], { limit: 5, minimum: 0.03 });
    expect(kept.map(({ name }) => name)).toEqual(['a', 'b']);
  });
});
