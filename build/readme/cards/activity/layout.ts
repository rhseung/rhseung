import type { Box } from '../../svg/squircle';
import { px } from '../../theme/tokens';

export const grid = { columns: 2, gap: px('spacing.sm') } as const;

const inset = px('spacing.mosaic.pad');
const iconSize = px('sizes.icon');

export const tile = {
  iconSize,
  iconTop: 10,
  inset,
  labelBaseline: 22,
  labelInset: iconSize + px('spacing.control.gap'),
  radius: px('radii.lg'),
  valueBaselineInset: 11,
  watermark: 36,
  watermarkInset: 12,
} as const;

export function placeInGrid<T>(area: Box, items: readonly T[], { columns, gap } = grid) {
  const rows = Math.ceil(items.length / columns);
  const width = (area.width - gap * (columns - 1)) / columns;
  const height = (area.height - gap * (rows - 1)) / rows;
  return items.map((item, index) => ({
    box: {
      height,
      width,
      x: area.x + (index % columns) * (width + gap),
      y: area.y + Math.floor(index / columns) * (height + gap),
    },
    item,
  }));
}
