import type { Icon } from '@/shared/config/registries/section';

export interface IconEntry {
  icon: Icon;
  id: string;
  label: string;
  words: string;
}

export interface IconGroup {
  icons: IconEntry[];
  id: string;
  label: () => string;
}

export function defineIconGroup(group: IconGroup) {
  return group;
}
