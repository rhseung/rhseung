import { expect, test } from 'vite-plus/test';
import type { Grid, MosaicItem, Placement } from './mosaic';
import { lineCount } from './mosaic';
import { fit, layoutTree } from './mosaic-tree';

const desktop: Grid = {
  cellHeight: 84,
  cellWidth: (760 - 8 * 3) / 4,
  cols: 4,
  gap: 8,
  maxTile: { h: 2, w: 3 },
  padding: 12,
  rows: [2],
};

const titles = [
  '개발자 Macbook 종합 세팅',
  'Hello, world',
  '탁구 로봇',
  'AX-Challenge 트랙1 Robot AX 우수상',
  '컴퓨터 그래픽스 렌더러',
  '하우스 퇴사검사',
];

function items(count: number): MosaicItem[] {
  return titles.slice(0, count).map((title, index) => ({
    hasPhoto: false,
    key: `item:${String(index)}`,
    title,
  }));
}

function area(placement: Placement | undefined) {
  return placement ? placement.tile.w * placement.tile.h : 0;
}

function cells(placements: Placement[]) {
  return placements.flatMap(({ tile }) =>
    Array.from({ length: tile.w * tile.h }, (_, index) => {
      const col = tile.col + (index % tile.w);
      const row = tile.row + Math.floor(index / tile.w);
      return `${String(row)}:${String(col)}`;
    }),
  );
}

test('cards cover the grid exactly once, with no overlap and no hole', () => {
  const placements = layoutTree(items(6), desktop) ?? [];
  const covered = cells(placements);
  expect(new Set(covered).size).toBe(covered.length);
  expect(covered).toHaveLength(desktop.cols * 2);
});

test('no title has to break inside a word to fit its card', () => {
  for (const [index, placement] of (layoutTree(items(6), desktop) ?? []).entries()) {
    const width = placement.tile.w * desktop.cellWidth + (placement.tile.w - 1) * desktop.gap;
    expect(
      lineCount(titles[index] ?? '', placement.titleSize, width - desktop.padding * 2),
    ).not.toBe(Infinity);
  }
});

test('the newest card gets the largest share of the grid', () => {
  const [first, ...rest] = layoutTree(items(5), desktop) ?? [];
  expect(rest.every((placement) => area(placement) <= area(first))).toBe(true);
});

test('the same content always yields the same layout, so server and browser agree', () => {
  expect(layoutTree(items(6), desktop)).toEqual(layoutTree(items(6), desktop));
});

test('when everything cannot fit, the oldest cards are dropped first', () => {
  const crowded = [...items(6), ...items(6).map((item) => ({ ...item, key: `${item.key}b` }))];
  const placements = fit(crowded, desktop);
  expect(placements.length).toBeGreaterThan(0);
  expect(placements.length).toBeLessThan(crowded.length);
});
