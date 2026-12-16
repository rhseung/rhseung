declare module 'virtual:content' {
  import type { Root } from 'hast';
  import type { Localized } from '@/shared/db/columns';
  import type {
    Award,
    LinkKind,
    Note,
    Position,
    Project,
    ProjectCategory,
    Relation,
  } from '@/shared/db/content-types';

  export const awards: Award[];
  export const linkKinds: LinkKind[];
  export const notes: Note[];
  export const positions: Position[];
  export const projectCategories: ProjectCategory[];
  export const projectBodies: Record<string, Partial<Localized<Root>>>;
  export const projects: Project[];
  export const relations: Relation[];
}
