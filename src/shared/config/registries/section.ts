import type { ComponentType, SVGProps } from 'react';
import type { FileRouteTypes } from '@/routeTree.gen';
import type { Locale } from '@/shared/i18n';
import type { Hue } from '@/shared/styles/palette';

export type Icon = ComponentType<SVGProps<SVGSVGElement>>;

export interface SectionEntry {
  slug: string;
  terms: readonly string[];
  title: string;
}

export interface SectionDefinition {
  entries?: {
    anchor?: true;
    list: (locale: Locale) => SectionEntry[];
    path: FileRouteTypes['to'];
  };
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
