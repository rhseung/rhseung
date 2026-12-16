import type { Project } from '@/shared/db';
import type { Locale } from '@/shared/i18n';

export function matchesQuery(project: Project, query: string, locale: Locale) {
  const words = query.trim().toLowerCase();
  if (!words) {
    return true;
  }
  return [project.title[locale], project.summary[locale]].some((text) =>
    text.toLowerCase().includes(words),
  );
}

export type ProjectGroup =
  | { items: Project[]; kind: 'pinned' }
  | { items: Project[]; kind: 'year'; year: number };

export function groupProjects(projects: Project[]) {
  const pinned = projects.filter((project) => project.pinned);
  const groups: ProjectGroup[] = pinned.length > 0 ? [{ items: pinned, kind: 'pinned' }] : [];
  for (const project of projects) {
    if (project.pinned) {
      continue;
    }
    const last = groups.at(-1);
    if (last?.kind === 'year' && last.year === project.start.year) {
      last.items.push(project);
    } else {
      groups.push({ items: [project], kind: 'year', year: project.start.year });
    }
  }
  return groups;
}
