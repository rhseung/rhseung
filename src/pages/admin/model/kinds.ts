import LinkIcon from '~icons/keyline-icons/link';
import TagIcon from '~icons/keyline-icons/tag';
import { sections } from '@/registries.gen';
import type { Icon } from '@/shared/config/registries/section';
import { m } from '@/shared/i18n';
import type { Hue } from '@/shared/styles/palette';

export interface AdminKind {
  group: 'content' | 'settings';
  hue?: Hue;
  icon: Icon;
  label: () => string;
}

function fromSection(section: (typeof sections)[keyof typeof sections]): AdminKind {
  return {
    group: 'content',
    ...('hue' in section ? { hue: section.hue } : null),
    icon: section.icon,
    label: section.label,
  };
}

export const adminKindIds = [
  'posts',
  'notes',
  'projects',
  'research',
  'career',
  'categories',
  'link-kinds',
] as const;

export type AdminKindId = (typeof adminKindIds)[number];

export const adminKinds: Record<AdminKindId, AdminKind> = {
  career: fromSection(sections.career),
  categories: { group: 'settings', icon: TagIcon, label: m.admin_categories },
  'link-kinds': { group: 'settings', icon: LinkIcon, label: m.admin_link_kinds },
  notes: fromSection(sections.note),
  posts: fromSection(sections.post),
  projects: fromSection(sections.project),
  research: fromSection(sections.research),
};

export function isAdminKind(value: string): value is AdminKindId {
  return adminKindIds.some((id) => id === value);
}
