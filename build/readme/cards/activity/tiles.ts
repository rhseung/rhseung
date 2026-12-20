import type { Hue } from '../../../../src/shared/styles/palette';
import type { Tally } from '../../github/types';

export const activityTiles = [
  { hue: 'blue', icon: 'keyline-icons:git-commit-horizontal', key: 'commits', label: 'Commits' },
  {
    hue: 'green',
    icon: 'keyline-icons:git-pull-request',
    key: 'pullRequests',
    label: 'Pull requests',
  },
  { hue: 'orange', icon: 'keyline-icons:circle-dot', key: 'issues', label: 'Issues' },
  { hue: 'violet', icon: 'keyline-icons:eye', key: 'reviews', label: 'Reviews' },
] as const satisfies { hue: Hue; icon: string; key: keyof Tally; label: string }[];

export type ActivityTileSpec = (typeof activityTiles)[number];
