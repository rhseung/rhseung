import { describe, expect, test } from 'vite-plus/test';
import { squircle } from './squircle';

const coordinates = (path: string) =>
  path
    .slice(1, -1)
    .split('L')
    .map((point) => point.split(',').map(Number));

describe('squircle', () => {
  test('stays inside its box', () => {
    const points = coordinates(squircle({ height: 40, width: 100, x: 10, y: 20 }, 12));
    for (const [x = 0, y = 0] of points) {
      expect(x).toBeGreaterThanOrEqual(10);
      expect(x).toBeLessThanOrEqual(110);
      expect(y).toBeGreaterThanOrEqual(20);
      expect(y).toBeLessThanOrEqual(60);
    }
  });

  test('shrinks the radius to fit a narrow box', () => {
    const points = coordinates(squircle({ height: 40, width: 6, x: 0, y: 0 }, 12));
    expect(Math.max(...points.map(([x = 0]) => x))).toBeLessThanOrEqual(6);
  });
});
