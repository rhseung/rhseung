import NotebookPenIcon from '~icons/keyline-icons/notebook-pen';
import { defineSection } from '@/shared/config/registries/section';
import { notes } from '@/shared/db';
import { m } from '@/shared/i18n';

export const section = defineSection({
  entries: {
    list: () =>
      notes.map((note) => ({
        slug: note.slug,
        terms: [note.title, note.summary, ...note.tags],
        title: note.title,
      })),
    path: '/notes/$slug',
  },
  hue: 'yellow',
  icon: NotebookPenIcon,
  keywords: ['notes', '노트', '메모'],
  label: m.section_note,
  order: 2,
  path: '/notes',
});
