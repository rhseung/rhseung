import type { JSONContent } from '@tiptap/core';
import { and, eq } from 'drizzle-orm';
import type { Temporal } from '../lib/temporal';
import type { Localized, YearMonth } from './columns';
import type { Database } from './database';
import type { ContentLink, projectProgress } from './schema';
import { notes, posts, projects, revisions } from './schema';

export type DocumentTable = 'notes' | 'posts';

export interface DocumentInput {
  body: JSONContent;
  slug: string;
  summary: string;
  tags: string[];
  title: string;
  wip: boolean;
}

export interface ProjectInput {
  body: Partial<Localized<JSONContent>>;
  category: string;
  end: null | YearMonth;
  links: ContentLink[];
  pinned: boolean;
  progress: (typeof projectProgress)[number];
  slug: string;
  start: YearMonth;
  summary: Localized<string>;
  title: Localized<string>;
  wip: boolean;
}

const documentTables = { notes, posts };

function revisionWrites(
  db: Database,
  table: 'notes' | 'posts' | 'projects',
  original: string,
  slug: string,
  body: string,
) {
  return [
    ...(slug === original
      ? []
      : [
          db
            .update(revisions)
            .set({ slug })
            .where(and(eq(revisions.table, table), eq(revisions.slug, original))),
        ]),
    db.insert(revisions).values({ body, slug, table }),
  ];
}

export function documentWrites(
  db: Database,
  table: DocumentTable,
  original: string,
  input: DocumentInput,
  publishedAt: null | Temporal.Instant,
) {
  const target = documentTables[table];
  return [
    db
      .update(target)
      .set({ ...input, publishedAt })
      .where(eq(target.slug, original)),
    ...revisionWrites(db, table, original, input.slug, JSON.stringify(input.body)),
  ] as const;
}

export function projectWrites(db: Database, original: string, input: ProjectInput) {
  return [
    db.update(projects).set(input).where(eq(projects.slug, original)),
    ...revisionWrites(db, 'projects', original, input.slug, JSON.stringify(input.body)),
  ] as const;
}
