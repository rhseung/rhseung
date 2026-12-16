import type { listAwards, listNotes, listPositions, listProjects } from './queries';

export type Award = Awaited<ReturnType<typeof listAwards>>[number];
export type Note = Awaited<ReturnType<typeof listNotes>>[number];
export type Position = Awaited<ReturnType<typeof listPositions>>[number];
export type Project = Awaited<ReturnType<typeof listProjects>>[number];
