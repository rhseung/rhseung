import { drizzle } from 'drizzle-orm/d1';

export type { Database } from './database';
export {
  getNote,
  getDocumentEntry,
  getLatestRevision,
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
export type {
  DocumentInput,
  DocumentTable,
  LatestRevision,
  ProjectInput,
  TaxonomyInput,
} from './mutations';
export {
  categoryWrites,
  createDocument,
  createProject,
  documentWrites,
  freeSlug,
  linkKindWrites,
  projectWrites,
  removeWrites,
} from './mutations';

export function openD1(binding: D1Database) {
  return drizzle(binding);
}
