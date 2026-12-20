import { describe, expect, test } from 'vite-plus/test';
import { placeInGrid } from './layout';

describe('placeInGrid', () => {
  test('fills the area edge to edge with equal gaps', () => {
    const placed = placeInGrid({ height: 100, width: 200, x: 10, y: 20 }, ['a', 'b', 'c', 'd'], {
      columns: 2,
      gap: 8,
    });
    expect(placed.map(({ box }) => box)).toEqual([
      { height: 46, width: 96, x: 10, y: 20 },
      { height: 46, width: 96, x: 114, y: 20 },
      { height: 46, width: 96, x: 10, y: 74 },
      { height: 46, width: 96, x: 114, y: 74 },
    ]);
  });
});
