import { drizzle } from 'drizzle-orm/d1';

export type { Database } from './database';
export {
  getNote,
  getDocumentEntry,
  getLatestRevision,
  getProject,
  getProjectEntry,
  getRecord,
  getRevision,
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
  listRevisions,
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
  movedWrites,
  relinkWrites,
  positionUpdate,
  projectWrites,
  removeRecordWrites,
  removeWrites,
  researchUpdate,
} from './mutations';

export function openD1(binding: D1Database) {
  return drizzle(binding);
}
