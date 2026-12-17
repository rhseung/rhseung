import { createFileRoute, Outlet } from '@tanstack/react-router';
import { sectionIds, sections } from '@/registries.gen';
import { m, useLocale } from '@/shared/i18n';
import { SiteShell } from '@/shared/ui/site-shell';

const navSections = sectionIds.map((id) => sections[id]);

export const Route = createFileRoute('/_site')({ component: SiteLayout });

function SiteLayout() {
  const locale = useLocale();
  const searchGroups = [
    {
      items: navSections.map((section) => ({
        href: section.path,
        icon: section.icon,
        meta: section.path,
        terms: [section.label(), ...section.keywords].join(' ').toLowerCase(),
        title: section.label(),
      })),
      name: m.search_go(),
    },
  ];
  return (
    <SiteShell key={locale} searchGroups={searchGroups} sections={navSections}>
      <Outlet />
    </SiteShell>
  );
}
