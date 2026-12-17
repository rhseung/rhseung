import { drizzle } from 'drizzle-orm/d1';

export type { Database } from './database';
export {
  getNote,
  getDocumentEntry,
  getLatestRevision,
  getProject,
  getProjectEntry,
  getRecord,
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
  awardUpdate,
  categoryWrites,
  createDocument,
  createProject,
  createRecord,
  documentWrites,
  freeSlug,
  linkKindWrites,
  positionUpdate,
  projectWrites,
  removeRecordWrites,
  removeWrites,
  researchUpdate,
} from './mutations';

export function openD1(binding: D1Database) {
  return drizzle(binding);
}
