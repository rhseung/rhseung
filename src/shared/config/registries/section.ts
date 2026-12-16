import type { ComponentType, SVGProps } from 'react';
import type { FileRouteTypes } from '@/routeTree.gen';
import type { Hue } from '@/shared/styles/palette';

export type Icon = ComponentType<SVGProps<SVGSVGElement>>;

export interface SectionDefinition {
  hue?: Hue;
  icon: Icon;
  keywords: readonly string[];
  label: () => string;
  order: number;
  path: FileRouteTypes['to'];
}

export function defineSection<const T extends SectionDefinition>(definition: T) {
  return definition;
}
