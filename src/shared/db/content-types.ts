import type { Root } from 'hast';
import type { Backlink, Heading } from '../lib/markdown';
import type {
  listAdminContent,
  listAwards,
  listLinkKinds,
  listNotes,
  listPositions,
  listPosts,
  listProjectCategories,
  listProjects,
  listRedirects,
  listRelations,
  listResearch,
} from './queries';

export interface Contribution {
  count: number;
  date: string;
  level: 0 | 1 | 2 | 3 | 4;
}

export type Award = Awaited<ReturnType<typeof listAwards>>[number];
export interface SvgIcon {
  body: string;
  viewBox: string;
}

export type LinkKind = Omit<Awaited<ReturnType<typeof listLinkKinds>>[number], 'icon'> & {
  icon: SvgIcon;
};
export type Note = Awaited<ReturnType<typeof listNotes>>[number];
export type { Backlink };
export type NoteEntry = Omit<Note, 'body'>;
export interface NoteBody extends RenderedBody {
  backlinks: Backlink[];
}
export type Post = Awaited<ReturnType<typeof listPosts>>[number];
export type PostEntry = Omit<Post, 'body'>;
export interface RenderedBody {
  outline: Heading[];
  tree: Root;
}
export type Position = Awaited<ReturnType<typeof listPositions>>[number];
export type ProjectCategory = Omit<
  Awaited<ReturnType<typeof listProjectCategories>>[number],
  'icon'
> & { icon: SvgIcon };
export type Research = Awaited<ReturnType<typeof listResearch>>[number];
export type Redirect = Awaited<ReturnType<typeof listRedirects>>[number];
export type Relation = Awaited<ReturnType<typeof listRelations>>[number];
export type Project = Awaited<ReturnType<typeof listProjects>>[number];

export type AdminContent = Awaited<ReturnType<typeof listAdminContent>>;
