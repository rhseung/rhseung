import FolderIcon from '~icons/keyline-icons/folder';
import { defineSection } from '@/shared/config/registries/section';
import { projectCategories, projects } from '@/shared/db';
import { m } from '@/shared/i18n';

export const section = defineSection({
  entries: {
    anchor: true,
    list: (locale) =>
      projects.map((project) => ({
        slug: project.slug,
        terms: [
          project.title[locale],
          project.summary[locale],
          projectCategories.find(({ slug }) => slug === project.category)?.label[locale] ?? '',
        ],
        title: project.title[locale],
      })),
    path: '/projects',
  },
  hue: 'blue',
  icon: FolderIcon,
  keywords: ['projects', 'portfolio', '프로젝트', '포트폴리오'],
  label: m.section_project,
  order: 1,
  path: '/projects',
});
