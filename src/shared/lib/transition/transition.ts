export type TransitionType = 'ahead' | 'back' | 'down' | 'same' | 'up';

interface TransitionLocation {
  href: string;
  state: { __TSR_index?: number };
}

const withoutHash = (href: string) => href.split('#')[0];

export function transitionTypes({
  fromLocation,
  toLocation,
}: {
  fromLocation?: TransitionLocation | undefined;
  toLocation: TransitionLocation;
}): false | TransitionType[] {
  if (!fromLocation || fromLocation.href === toLocation.href) {
    return ['same'];
  }
  if (withoutHash(fromLocation.href) === withoutHash(toLocation.href)) {
    return false;
  }
  const from = fromLocation.state.__TSR_index ?? 0;
  const to = toLocation.state.__TSR_index ?? 0;
  return [to < from ? 'back' : 'ahead'];
}
