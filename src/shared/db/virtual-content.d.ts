declare module 'virtual:content' {
  import type { Award, Note, Position, Project } from '@/shared/db/content-types';

  export const awards: Award[];
  export const notes: Note[];
  export const positions: Position[];
  export const projects: Project[];
}
