import { m } from '@/shared/i18n';
import type { Hue } from '@/shared/styles/palette';
import { hues } from '@/shared/styles/palette';

const labels: Record<Hue, () => string> = {
  blue: m.hue_blue,
  green: m.hue_green,
  orange: m.hue_orange,
  pink: m.hue_pink,
  red: m.hue_red,
  sky: m.hue_sky,
  teal: m.hue_teal,
  violet: m.hue_violet,
  yellow: m.hue_yellow,
};

export const hueOptions: { hue: Hue | null; label: () => string }[] = [
  { hue: null, label: m.hue_none },
  ...hues.map((hue) => ({ hue, label: labels[hue] })),
];
