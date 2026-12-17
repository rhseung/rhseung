import { and, asc, desc, eq } from 'drizzle-orm';
import type { Database } from './database';
import {
  awards,
  linkKinds,
  notes,
  positions,
  posts,
  projectCategories,
  projects,
  redirects,
  relations,
  research,
  revisions,
} from './schema';

export function listLinkKinds(db: Database) {
  return db.select().from(linkKinds);
}

export function listResearch(db: Database) {
  return db.select().from(research).where(eq(research.wip, false)).orderBy(desc(research.start));
}

export function listRedirects(db: Database) {
  return db.select().from(redirects);
}

export function listRelations(db: Database) {
  return db.select().from(relations);
}

export function listProjectCategories(db: Database) {
  return db.select().from(projectCategories).orderBy(asc(projectCategories.order));
}

export function listProjects(db: Database) {
  return db
    .select()
    .from(projects)
    .where(eq(projects.wip, false))
    .orderBy(desc(projects.pinned), desc(projects.start));
}

export async function getProject(db: Database, slug: string) {
  const [project] = await db
    .select()
    .from(projects)
    .where(and(eq(projects.wip, false), eq(projects.slug, slug)));
  return project;
}

export function listPositions(db: Database) {
  return db
    .select()
    .from(positions)
    .where(eq(positions.wip, false))
    .orderBy(asc(positions.kind), desc(positions.start));
}

export function listAwards(db: Database) {
  return db.select().from(awards).where(eq(awards.wip, false)).orderBy(desc(awards.date));
}

export function listNotes(db: Database) {
  return db.select().from(notes).where(eq(notes.wip, false)).orderBy(desc(notes.publishedAt));
}

export async function getNote(db: Database, slug: string) {
  const [note] = await db
    .select()
    .from(notes)
    .where(and(eq(notes.wip, false), eq(notes.slug, slug)));
  return note;
}

export function listPosts(db: Database) {
  return db.select().from(posts).where(eq(posts.wip, false)).orderBy(desc(posts.publishedAt));
}

export async function listAdminContent(db: Database) {
  const [allAwards, kinds, allNotes, allPositions, allPosts, categories, allProjects, allResearch] =
    await Promise.all([
      db.select().from(awards).orderBy(desc(awards.date)),
      db.select().from(linkKinds),
      db.select().from(notes).orderBy(desc(notes.updatedAt)),
      db.select().from(positions).orderBy(asc(positions.kind), desc(positions.start)),
      db.select().from(posts).orderBy(desc(posts.updatedAt)),
      db.select().from(projectCategories).orderBy(asc(projectCategories.order)),
      db.select().from(projects).orderBy(desc(projects.pinned), desc(projects.start)),
      db.select().from(research).orderBy(desc(research.start)),
    ]);
  return {
    awards: allAwards,
    categories,
    linkKinds: kinds,
    notes: allNotes,
    positions: allPositions,
    posts: allPosts,
    projects: allProjects,
    research: allResearch,
  };
}

export async function getDocumentEntry(db: Database, table: 'notes' | 'posts', slug: string) {
  const target = table === 'posts' ? posts : notes;
  const [row] = await db.select().from(target).where(eq(target.slug, slug));
  return row;
}

export async function getProjectEntry(db: Database, slug: string) {
  const [row] = await db.select().from(projects).where(eq(projects.slug, slug));
  return row;
}

export async function getLatestRevision(
  db: Database,
  table: 'notes' | 'posts' | 'projects',
  slug: string,
) {
  const [row] = await db
    .select({ body: revisions.body, createdAt: revisions.createdAt, id: revisions.id })
    .from(revisions)
    .where(and(eq(revisions.table, table), eq(revisions.slug, slug)))
    .orderBy(desc(revisions.id))
    .limit(1);
  return row;
}

export function listRevisions(db: Database, table: 'notes' | 'posts' | 'projects', slug: string) {
  return db
    .select({ createdAt: revisions.createdAt, id: revisions.id })
    .from(revisions)
    .where(and(eq(revisions.table, table), eq(revisions.slug, slug)))
    .orderBy(desc(revisions.id))
    .limit(100);
}

export async function getRevision(
  db: Database,
  table: 'notes' | 'posts' | 'projects',
  slug: string,
  id: number,
) {
  const [row] = await db
    .select({ body: revisions.body })
    .from(revisions)
    .where(and(eq(revisions.table, table), eq(revisions.slug, slug), eq(revisions.id, id)));
  return row;
}

export async function getRecord(
  db: Database,
  table: 'awards' | 'positions' | 'research',
  slug: string,
) {
  switch (table) {
    case 'awards': {
      const [row] = await db.select().from(awards).where(eq(awards.slug, slug));
      return row ? { row, table } : undefined;
    }
    case 'positions': {
      const [row] = await db.select().from(positions).where(eq(positions.slug, slug));
      return row ? { row, table } : undefined;
    }
    case 'research': {
      const [row] = await db.select().from(research).where(eq(research.slug, slug));
      return row ? { row, table } : undefined;
    }
  }
}
