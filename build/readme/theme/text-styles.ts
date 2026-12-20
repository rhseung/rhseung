import type { TextStyle } from '../svg/typesetter';
import { em, plain, px } from './tokens';

export const textStyles = {
  caption: { family: 'sans', size: px('fontSizes.c1'), weight: plain('fontWeights.regular') },
  figure: {
    family: 'numeric',
    size: px('fontSizes.h3'),
    tracking: em('letterSpacings.h3'),
    weight: plain('fontWeights.bold'),
  },
  figureUnit: { family: 'numeric', size: px('fontSizes.b3'), weight: plain('fontWeights.bold') },
  heading: {
    family: 'sans',
    size: px('fontSizes.h6'),
    tracking: em('letterSpacings.h6'),
    weight: plain('fontWeights.heading'),
  },
  legend: { family: 'sans', size: px('fontSizes.b3'), weight: plain('fontWeights.medium') },
  legendValue: {
    family: 'sans',
    size: px('fontSizes.c1'),
    tabular: true,
    weight: plain('fontWeights.regular'),
  },
  tileLabel: { family: 'sans', size: px('fontSizes.c1'), weight: plain('fontWeights.semibold') },
} as const satisfies Record<string, TextStyle>;

export const capHeight = 0.7;
