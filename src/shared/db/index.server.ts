import { drizzle } from 'drizzle-orm/d1';

export type { Database } from './database';
export {
  getNote,
  getDocumentEntry,
  getProject,
  getProjectEntry,
  listAdminContent,
  listAwards,
  listLinkKinds,
  listNotes,
  listPositions,
  listPosts,
  listProjectCategories,
  listProjects,
  listRelations,
  listResearch,
} from './queries';
export type { DocumentInput, DocumentTable, ProjectInput } from './mutations';
export { documentWrites, projectWrites } from './mutations';

export function openD1(binding: D1Database) {
  return drizzle(binding);
}
