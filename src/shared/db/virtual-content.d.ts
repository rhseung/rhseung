declare module 'virtual:content' {
  import type { Root } from 'hast';
  import type { Localized } from '@/shared/db/columns';
  import type {
    Award,
    Contribution,
    LinkKind,
    NoteBody,
    NoteEntry,
    Position,
    PostEntry,
    Project,
    ProjectCategory,
    Redirect,
    Relation,
    RenderedBody,
    Research,
  } from '@/shared/db/content-types';
  import type { Temporal } from '@/shared/lib/temporal';

  export const awards: Award[];
  export const builtAt: Temporal.Instant;
  export const contributions: Contribution[];
  export const linkKinds: LinkKind[];
  export const noteBodies: Record<string, NoteBody>;
  export const notes: NoteEntry[];
  export const positions: Position[];
  export const postBodies: Record<string, RenderedBody>;
  export const posts: PostEntry[];
  export const projectCategories: ProjectCategory[];
  export const projectBodies: Record<string, Partial<Localized<Root>>>;
  export const projects: Project[];
  export const redirects: Redirect[];
  export const relations: Relation[];
  export const research: Research[];
}
