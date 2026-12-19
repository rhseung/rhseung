import type { Grid, MosaicItem, Placement, Tile } from './mosaic';
import { hash, lineCount, place, rowCandidates } from './mosaic';

interface Plan {
  cost: number;
  placements: Placement[];
}

const aspectLimit = 2.5;
const aspectPenalty = 4;
const sharePenalty = 12;
const photoHiddenPenalty = 1.5;
const jitter = 0.05;
const linePenalty = 0.6;
const rowPenalty = 0.8;
const pinwheelBonus = 0.35;

function weight(item: MosaicItem, index: number) {
  return (index === 0 ? 3 : 1) + (item.hasPhoto ? 1 : 0);
}

function shift(plan: Plan | null, col: number, row: number): Plan | null {
  if (!plan || (col === 0 && row === 0)) {
    return plan;
  }
  return {
    cost: plan.cost,
    placements: plan.placements.map((placement) => ({
      ...placement,
      tile: { ...placement.tile, col: placement.tile.col + col, row: placement.tile.row + row },
    })),
  };
}

function combine(parts: (Plan | null)[]): Plan | null {
  const plans: Plan[] = [];
  for (const part of parts) {
    if (!part) {
      return null;
    }
    plans.push(part);
  }
  return {
    cost: plans.reduce((sum, plan) => sum + plan.cost, 0),
    placements: plans.flatMap((plan) => plan.placements),
  };
}

type Region = [w: number, h: number, dx: number, dy: number];

function pinwheelRegions(w: number, h: number) {
  const layouts: Region[][] = [];
  for (let x1 = 1; x1 < w - 1; x1++) {
    for (let x2 = x1 + 1; x2 < w; x2++) {
      for (let y1 = 1; y1 < h - 1; y1++) {
        for (let y2 = y1 + 1; y2 < h; y2++) {
          const arms: Region[] = [
            [x2, y1, 0, 0],
            [w - x2, y2, x2, 0],
            [w - x1, h - y2, x1, y2],
            [x1, h - y1, 0, y1],
          ];
          const hub: Region = [x2 - x1, y2 - y1, x1, y1];
          for (let turn = 0; turn < 4; turn++) {
            layouts.push([...arms.slice(turn), ...arms.slice(0, turn), hub]);
          }
        }
      }
    }
  }
  return layouts;
}

export function layoutTree(items: MosaicItem[], grid: Grid): Placement[] | null {
  if (items.length === 0) {
    return [];
  }
  const weights = items.map((item, index) => weight(item, index));
  const totalWeight = weights.reduce((sum, value) => sum + value, 0);
  const seed = items.map((item) => item.key).join('|');
  const rowOptions = grid.rows ?? [
    ...new Set([...rowCandidates(items.length, grid), Math.ceil(items.length / grid.cols) + 1]),
  ];

  let best: Plan | null = null;
  for (const rows of rowOptions) {
    const totalArea = grid.cols * rows;
    const memo = new Map<string, Plan | null>();

    const leaf = (w: number, h: number, index: number): Plan | null => {
      const id = `L${String(w)},${String(h)},${String(index)}`;
      const cached = memo.get(id);
      if (cached !== undefined) {
        return cached;
      }
      const item = items[index];
      const itemWeight = weights[index];
      if (!item || itemWeight === undefined) {
        return null;
      }
      const tile: Tile = { col: 0, h, row: 0, w };
      const placement = place(item, tile, grid, index === 0);
      let plan: Plan | null = null;
      if (placement) {
        const width = w * grid.cellWidth + (w - 1) * grid.gap;
        const height = h * grid.cellHeight + (h - 1) * grid.gap;
        const aspect = Math.max(width / height, height / width);
        const share = (w * h) / totalArea - itemWeight / totalWeight;
        const textWidth = (placement.photo ? width * 0.52 : width) - grid.padding * 2;
        const lines = lineCount(item.title, placement.titleSize, textWidth);
        plan = {
          cost:
            Math.max(0, aspect - aspectLimit) ** 2 * aspectPenalty +
            share ** 2 * sharePenalty * items.length +
            Math.max(0, lines - 2) * linePenalty +
            (item.hasPhoto && !placement.photo ? photoHiddenPenalty : 0) +
            (hash(`${seed}|${id}`) / 2 ** 32) * jitter,
          placements: [placement],
        };
      }
      memo.set(id, plan);
      return plan;
    };

    const solve = (w: number, h: number, from: number, to: number): Plan | null => {
      const count = to - from;
      if (w * h < count) {
        return null;
      }
      if (count === 1) {
        return leaf(w, h, from);
      }
      const id = `${String(w)},${String(h)},${String(from)},${String(to)}`;
      const cached = memo.get(id);
      if (cached !== undefined) {
        return cached;
      }

      let found: Plan | null = null;
      const consider = (plan: Plan | null) => {
        if (plan && (!found || plan.cost < found.cost)) {
          found = plan;
        }
      };

      for (let k = from + 1; k < to; k++) {
        for (let cut = 1; cut < w; cut++) {
          consider(combine([solve(cut, h, from, k), shift(solve(w - cut, h, k, to), cut, 0)]));
        }
        for (let cut = 1; cut < h; cut++) {
          consider(combine([solve(w, cut, from, k), shift(solve(w, h - cut, k, to), 0, cut)]));
        }
      }

      if (count === 5 && w >= 3 && h >= 3) {
        for (const regions of pinwheelRegions(w, h)) {
          const pinwheel = combine(
            regions.map(([rw, rh, dx, dy], part) => shift(leaf(rw, rh, from + part), dx, dy)),
          );
          consider(pinwheel && { ...pinwheel, cost: pinwheel.cost - pinwheelBonus });
        }
      }

      memo.set(id, found);
      return found;
    };

    const solved = solve(grid.cols, rows, 0, items.length);
    const ideal = rowOptions[0] ?? rows;
    const plan = solved && { ...solved, cost: solved.cost + Math.abs(rows - ideal) * rowPenalty };
    if (plan && (!best || plan.cost < best.cost)) {
      best = plan;
    }
  }
  return best?.placements ?? null;
}

export function fit(items: MosaicItem[], grid: Grid) {
  for (let count = items.length; count > 0; count--) {
    const placements = layoutTree(items.slice(0, count), grid);
    if (placements) {
      return placements;
    }
  }
  return [];
}
