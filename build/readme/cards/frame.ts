import { px } from '../theme/tokens';

export const cardSize = { height: 192, width: 409 } as const;

export const pad = px('spacing.stack');

const iconSize = px('sizes.icon');

export const header = {
  baseline: 13,
  countGap: px('spacing.xs'),
  height: iconSize,
  iconSize,
  titleInset: iconSize + px('spacing.sm'),
} as const;

export const bodyGap = px('spacing.md');

export const content = {
  bottom: cardSize.height - pad,
  left: pad,
  right: cardSize.width - pad,
  top: pad + header.height,
  width: cardSize.width - pad * 2,
} as const;
