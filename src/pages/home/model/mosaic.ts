export interface Tile {
  col: number;
  h: number;
  row: number;
  w: number;
}

export interface MosaicItem {
  hasPhoto: boolean;
  key: string;
  title: string;
}

export interface Placement {
  photo: boolean;
  tile: Tile;
  titleSize: number;
}

export interface Grid {
  cellHeight: number;
  cellWidth: number;
  cols: number;
  gap: number;
  maxTile: { h: number; w: number };
  padding: number;
  rows?: number[];
}

function textWidth(text: string, size: number) {
  let width = 0;
  for (const char of text) {
    if (/[ㄱ-힝]/.test(char)) {
      width += size * 0.94;
    } else if (char === ' ') {
      width += size * 0.28;
    } else if (/[A-Z]/.test(char)) {
      width += size * 0.66;
    } else if (/[a-z0-9]/.test(char)) {
      width += size * 0.55;
    } else {
      width += size * 0.45;
    }
  }
  return width;
}

export function lineCount(title: string, size: number, width: number) {
  let lines = 1;
  let line = 0;
  for (const word of title.split(' ')) {
    const wordWidth = textWidth(word, size);
    if (wordWidth > width) {
      return Infinity;
    }
    const next = line === 0 ? wordWidth : line + textWidth(' ', size) + wordWidth;
    if (next > width) {
      lines++;
      line = wordWidth;
    } else {
      line = next;
    }
  }
  return lines;
}

const photoMinCols = 2;

const titleSizes = { first: [22, 18, 15], rest: [15, 13] } as const;

export function place(item: MosaicItem, tile: Tile, grid: Grid, first: boolean): Placement | null {
  const width = tile.w * grid.cellWidth + (tile.w - 1) * grid.gap;
  const height = tile.h * grid.cellHeight + (tile.h - 1) * grid.gap;
  const photo = item.hasPhoto && tile.w >= photoMinCols;
  const textArea = (photo ? width * 0.52 : width) - grid.padding * 2;
  const room = height - grid.padding * 2 - 20 - (first ? 50 : 0);
  for (const size of first ? titleSizes.first : titleSizes.rest) {
    if (lineCount(item.title, size, textArea) * size * 1.3 <= room) {
      return { photo, tile, titleSize: size };
    }
  }
  return null;
}

export function hash(text: string) {
  let value = 2_166_136_261;
  for (const char of text) {
    value ^= char.codePointAt(0) ?? 0;
    value = Math.imul(value, 16_777_619);
  }
  return value >>> 0;
}

export function rowCandidates(count: number, grid: Grid) {
  if (grid.rows) {
    return grid.rows;
  }
  const area = grid.maxTile.w * grid.maxTile.h;
  const min = Math.max(1, Math.ceil(count / grid.cols));
  const max = Math.max(min, Math.floor((count * area) / grid.cols));
  const rows: number[] = [];
  for (let value = min; value <= max; value++) {
    rows.push(value);
  }
  return rows.toSorted(
    (a, b) => Math.abs(a * grid.cols - 2 * count) - Math.abs(b * grid.cols - 2 * count) || a - b,
  );
}
