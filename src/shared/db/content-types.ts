import type {
  listAwards,
  listLinkKinds,
  listNotes,
  listPositions,
  listProjectCategories,
  listProjects,
  listRelations,
} from './queries';

export type Award = Awaited<ReturnType<typeof listAwards>>[number];
export interface SvgIcon {
  body: string;
  viewBox: string;
}

export type LinkKind = Omit<Awaited<ReturnType<typeof listLinkKinds>>[number], 'icon'> & {
  icon: SvgIcon;
};
export type Note = Awaited<ReturnType<typeof listNotes>>[number];
export type Position = Awaited<ReturnType<typeof listPositions>>[number];
export type ProjectCategory = Awaited<ReturnType<typeof listProjectCategories>>[number];
export type Relation = Awaited<ReturnType<typeof listRelations>>[number];
export type Project = Awaited<ReturnType<typeof listProjects>>[number];
