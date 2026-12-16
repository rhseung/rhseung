import NotebookPenIcon from '~icons/keyline-icons/notebook-pen';
import { defineSection } from '@/shared/config/registries/section';
import { m } from '@/shared/i18n';

export const section = defineSection({
  hue: 'yellow',
  icon: NotebookPenIcon,
  keywords: ['notes', '노트', '메모'],
  label: m.section_note,
  order: 2,
  path: '/notes',
});
