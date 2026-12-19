import type { SectionDefinition } from '@/shared/config/registries/section';

export type NavSection = SectionDefinition & { id: string };

export function activeSection(sections: NavSection[], pathname: string) {
  const owners = sections.filter(
    (section) =>
      section.path === '/' || pathname === section.path || pathname.startsWith(`${section.path}/`),
  );
  return owners.toSorted((a, b) => b.path.length - a.path.length)[0];
}
