export type TransitionType = 'ahead' | 'back' | 'same';

interface TransitionLocation {
  href: string;
  state: { __TSR_index?: number };
}

export function transitionTypes({
  fromLocation,
  toLocation,
}: {
  fromLocation?: TransitionLocation | undefined;
  toLocation: TransitionLocation;
}): TransitionType[] {
  if (!fromLocation || fromLocation.href === toLocation.href) {
    return ['same'];
  }
  const from = fromLocation.state.__TSR_index ?? 0;
  const to = toLocation.state.__TSR_index ?? 0;
  return [to < from ? 'back' : 'ahead'];
}
