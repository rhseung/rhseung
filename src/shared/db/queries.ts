import { and, asc, desc, eq } from 'drizzle-orm';
import type { Database } from './database';
import { awards, notes, positions, posts, projects } from './schema';

export function listProjects(db: Database) {
  return db
    .select()
    .from(projects)
    .where(eq(projects.state, 'published'))
    .orderBy(desc(projects.start));
}

export async function getProject(db: Database, slug: string) {
  const [project] = await db
    .select()
    .from(projects)
    .where(and(eq(projects.state, 'published'), eq(projects.slug, slug)));
  return project;
}

export function listPositions(db: Database) {
  return db
    .select()
    .from(positions)
    .where(eq(positions.state, 'published'))
    .orderBy(asc(positions.kind), desc(positions.start));
}

export function listAwards(db: Database) {
  return db.select().from(awards).where(eq(awards.state, 'published')).orderBy(desc(awards.date));
}

export function listNotes(db: Database) {
  return db
    .select()
    .from(notes)
    .where(eq(notes.state, 'published'))
    .orderBy(desc(notes.publishedAt));
}

export async function getNote(db: Database, slug: string) {
  const [note] = await db
    .select()
    .from(notes)
    .where(and(eq(notes.state, 'published'), eq(notes.slug, slug)));
  return note;
}

export function listPosts(db: Database) {
  return db
    .select()
    .from(posts)
    .where(eq(posts.state, 'published'))
    .orderBy(desc(posts.publishedAt));
}
