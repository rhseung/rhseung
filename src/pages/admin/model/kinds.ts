import { sections } from '@/registries.gen';
import type { Icon } from '@/shared/config/registries/section';
import type { Hue } from '@/shared/styles/palette';

export interface AdminKind {
  hue?: Hue;
  icon: Icon;
  label: () => string;
  order: number;
}

function fromSection(section: (typeof sections)[keyof typeof sections]): AdminKind {
  return {
    ...('hue' in section ? { hue: section.hue } : null),
    icon: section.icon,
    label: section.label,
    order: section.order,
  };
}

export const adminKindIds = ['posts', 'notes', 'projects', 'research', 'career'] as const;

export type AdminKindId = (typeof adminKindIds)[number];

export const adminKinds: Record<AdminKindId, AdminKind> = {
  career: fromSection(sections.career),
  notes: fromSection(sections.note),
  posts: fromSection(sections.post),
  projects: fromSection(sections.project),
  research: fromSection(sections.research),
};

export const adminKindOrder: AdminKindId[] = adminKindIds.toSorted(
  (a, b) => adminKinds[a].order - adminKinds[b].order,
);

export function isAdminKind(value: string): value is AdminKindId {
  return adminKindIds.some((id) => id === value);
}
