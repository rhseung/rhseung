import FolderIcon from '~icons/keyline-icons/folder';
import { defineSection } from '@/shared/config/registries/section';
import { m } from '@/shared/i18n';

export const section = defineSection({
  hue: 'blue',
  icon: FolderIcon,
  keywords: ['projects', 'portfolio', '프로젝트', '포트폴리오'],
  label: m.section_project,
  order: 1,
  path: '/projects',
});
