import type { ComponentType, SVGProps } from 'react';
import type { FileRouteTypes } from '@/routeTree.gen';
import type { Hue } from '@/shared/styles/palette';

export type Icon = ComponentType<SVGProps<SVGSVGElement>>;

export interface SectionDefinition {
  hue?: Hue;
  icon: Icon;
  keywords: readonly string[];
  // 문자열로 받으면 모듈을 처음 읽은 요청의 언어로 굳는다. 쓰는 자리에서 불러야 그 요청의 언어가 된다.
  label: () => string;
  order: number;
  path: FileRouteTypes['to'];
}

export function defineSection<const T extends SectionDefinition>(definition: T) {
  return definition;
}
