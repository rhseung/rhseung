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

export function groupByYear(projects: Project[]) {
  const groups: { items: Project[]; year: number }[] = [];
  for (const project of projects) {
    const last = groups.at(-1);
    if (last?.year === project.start.year) {
      last.items.push(project);
    } else {
      groups.push({ items: [project], year: project.start.year });
    }
  }
  return groups;
}
