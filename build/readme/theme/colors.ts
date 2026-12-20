import { activity, neutral, white } from '../../../src/shared/styles/palette';
import { plain } from './tokens';

export const schemes = ['light', 'dark'] as const;

export type Scheme = (typeof schemes)[number];

export function colors(scheme: Scheme) {
  const steps = neutral[scheme];
  return {
    muted: activity[scheme][2],
    strong: steps[8],
    subtle: steps[6],
    text: steps[7],
  };
}

export type Colors = ReturnType<typeof colors>;

export const onDeep = {
  icon: `${white}cc`,
  label: `${white}dd`,
  value: white,
  watermark: white,
} as const;

export const watermarkOpacity = plain('opacity.watermark');
