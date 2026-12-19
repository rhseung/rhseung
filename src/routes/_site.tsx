import { createFileRoute, Outlet } from '@tanstack/react-router';
import { sectionIds, sections } from '@/registries.gen';
import type { Locale } from '@/shared/i18n';
import { m, useLocale } from '@/shared/i18n';
import type { SearchGroup } from '@/shared/ui/search-dialog';
import { SiteShell } from '@/shared/ui/site-shell';

const navSections = sectionIds.map((id) => sections[id]);

export const Route = createFileRoute('/_site')({ component: SiteLayout });

function searchGroups(locale: Locale): SearchGroup[] {
  const pages: SearchGroup = {
    items: navSections.map((section) => ({
      icon: section.icon,
      meta: section.path,
      params: {},
      terms: [section.label(), ...section.keywords].join(' ').toLowerCase(),
      title: section.label(),
      to: section.path,
    })),
    name: m.search_go(),
  };
  const content = navSections.flatMap((section): SearchGroup[] =>
    'entries' in section
      ? [
          {
            items: section.entries.list(locale).map((entry) => ({
              icon: section.icon,
              ...('anchor' in section.entries
                ? { hash: entry.slug, params: {} }
                : { params: { slug: entry.slug } }),
              terms: [entry.title, ...entry.terms].join(' ').toLowerCase(),
              title: entry.title,
              to: section.entries.path,
            })),
            name: section.label(),
            queryOnly: true,
          },
        ]
      : [],
  );
  return [pages, ...content];
}

function SiteLayout() {
  const locale = useLocale();
  return (
    <SiteShell key={locale} searchGroups={searchGroups(locale)} sections={navSections}>
      <Outlet />
    </SiteShell>
  );
}
