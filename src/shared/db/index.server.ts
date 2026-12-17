import { drizzle } from 'drizzle-orm/d1';
import type { Database } from './database';

export type { Database } from './database';
export {
  getNote,
  getProject,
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

export function openD1(binding: D1Database): Database {
  return drizzle(binding);
}
