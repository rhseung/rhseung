import type {
  listAwards,
  listNotes,
  listPositions,
  listProjectCategories,
  listProjects,
} from './queries';

export type Award = Awaited<ReturnType<typeof listAwards>>[number];
export type Note = Awaited<ReturnType<typeof listNotes>>[number];
export type Position = Awaited<ReturnType<typeof listPositions>>[number];
export type ProjectCategory = Awaited<ReturnType<typeof listProjectCategories>>[number];
export type Project = Awaited<ReturnType<typeof listProjects>>[number];
