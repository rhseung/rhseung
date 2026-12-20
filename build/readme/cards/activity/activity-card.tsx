import type { ActivitySummary } from '../../stats/activity';
import type { Colors } from '../../theme/colors';
import { CardHeader } from '../card-header';
import { bodyGap, content } from '../frame';
import { ActivityTile } from './activity-tile';
import { placeInGrid } from './layout';
import { activityTiles } from './tiles';

export const activityCardIcons = [
  'keyline-icons:activity',
  ...activityTiles.map(({ icon }) => icon),
] as const;

interface ActivityCardProps {
  activity: ActivitySummary;
  colors: Colors;
}

const top = content.top + bodyGap;
const tiles = placeInGrid(
  { height: content.bottom - top, width: content.width, x: content.left, y: top },
  activityTiles,
);

export function ActivityCard({ activity, colors }: ActivityCardProps) {
  return (
    <>
      <CardHeader
        caption={activity.since === null ? 'all time' : `since ${String(activity.since)}`}
        colors={colors}
        icon="keyline-icons:activity"
        title="Activity"
      />
      {tiles.map(({ box, item }) => (
        <ActivityTile box={box} key={item.key} spec={item} value={activity[item.key]} />
      ))}
    </>
  );
}
