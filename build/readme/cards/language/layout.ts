import type { TextStyle } from '../../svg/typesetter';
import { capHeight, textStyles } from '../../theme/text-styles';
import { px } from '../../theme/tokens';
import { content } from '../frame';

export const bar = { gap: 3, height: 56, minWidth: 6, radius: px('radii.md') } as const;

export const barLabel = { baselineInset: 10, endInset: 5, inset: 8, unitGap: 2 } as const;

export const legend = {
  columnGap: px('spacing.stack'),
  columns: 3,
  nameInset: 16,
  rowStep: 26,
  swatch: px('sizes.activity.legend'),
  swatchRadius: 3.5,
  valueGap: 6,
} as const;

export type Measure = (text: string, style: TextStyle) => number;

export function segmentWidths(shares: number[], total: number, minWidth: number = bar.minWidth) {
  const raw = shares.map((share) => share * total);
  const deficit = raw.reduce((sum, width) => sum + Math.max(0, minWidth - width), 0);
  const wide = raw.filter((width) => width >= minWidth).reduce((sum, width) => sum + width, 0);
  return raw.map((width) => (width < minWidth ? minWidth : width - (deficit * width) / wide));
}

export function legendHeight(entries: number) {
  const rows = Math.ceil(entries / legend.columns);
  return textStyles.legend.size * capHeight + legend.rowStep * (rows - 1);
}

export function verticalLayout(entries: number) {
  const gap = (content.bottom - content.top - bar.height - legendHeight(entries)) / 2;
  const barTop = content.top + gap;
  return { barTop, legendTop: barTop + bar.height + gap };
}

const shortNames: Record<string, string> = { 'Jupyter Notebook': 'Jupyter' };

export function fitName(measure: Measure, name: string, room: number) {
  const short = shortNames[name] ?? name;
  if (measure(short, textStyles.legend) <= room) {
    return short;
  }
  let cut = short;
  while (cut.length > 1 && measure(`${cut}...`, textStyles.legend) > room) {
    cut = cut.slice(0, -1);
  }
  return `${cut.trimEnd()}...`;
}
