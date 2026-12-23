import type { JSONContent } from '@tiptap/core';
import { and, desc, eq, notInArray, or } from 'drizzle-orm';
import { Temporal } from '../lib/temporal';
import type { Hue } from '../styles/palette';
import type { Localized, YearMonth } from './columns';
import type { Database } from './database';
import type { ContentLink, contentTables, projectProgress } from './schema';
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
  category: string;
  cover: null | string;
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

export interface LatestRevision {
  body: string;
  createdAt: Temporal.Instant;
  id: number;
}

const revisionWindow = { minutes: 10 };
export const revisionLimit = 100;

function revisionWrites(
  db: Database,
  table: DocumentTable,
  original: string,
  slug: string,
  body: string,
  latest: LatestRevision | undefined,
  now: Temporal.Instant,
) {
  const moved =
    slug === original
      ? []
      : [
          db
            .update(revisions)
            .set({ slug })
            .where(and(eq(revisions.table, table), eq(revisions.slug, original))),
        ];
  if (latest?.body === body) {
    return moved;
  }
  const recent =
    latest !== undefined && Temporal.Instant.compare(latest.createdAt.add(revisionWindow), now) > 0;
  if (recent) {
    return [...moved, db.update(revisions).set({ body }).where(eq(revisions.id, latest.id))];
  }
  const entry = and(eq(revisions.table, table), eq(revisions.slug, slug));
  return [
    ...moved,
    db.delete(revisions).where(
      and(
        entry,
        notInArray(
          revisions.id,
          db
            .select({ id: revisions.id })
            .from(revisions)
            .where(entry)
            .orderBy(desc(revisions.id))
            .limit(revisionLimit - 1),
        ),
      ),
    ),
    db.insert(revisions).values({ body, createdAt: now, slug, table }),
  ];
}

export function relinkWrites(
  db: Database,
  table: (typeof contentTables)[number],
  from: string,
  to: string,
) {
  return from === to
    ? []
    : [
        db
          .update(relations)
          .set({ fromSlug: to })
          .where(and(eq(relations.fromTable, table), eq(relations.fromSlug, from))),
        db
          .update(relations)
          .set({ toSlug: to })
          .where(and(eq(relations.toTable, table), eq(relations.toSlug, from))),
      ];
}

export function documentWrites(
  db: Database,
  table: DocumentTable,
  original: string,
  input: DocumentInput,
  publishedAt: null | Temporal.Instant,
  latest: LatestRevision | undefined,
  now: Temporal.Instant,
) {
  const target = documentTables[table];
  return [
    db
      .update(target)
      .set({ ...input, publishedAt })
      .where(eq(target.slug, original)),
    ...revisionWrites(db, table, original, input.slug, JSON.stringify(input.body), latest, now),
    ...relinkWrites(db, table, original, input.slug),
  ] as const;
}

export function projectWrites(db: Database, original: string, input: ProjectInput) {
  return [
    db.update(projects).set(input).where(eq(projects.slug, original)),
    ...relinkWrites(db, 'projects', original, input.slug),
  ] as const;
}

export function freeSlug(taken: readonly string[], base = 'untitled') {
  if (!taken.includes(base)) {
    return base;
  }
  let index = 2;
  while (taken.includes(`${base}-${String(index)}`)) {
    index += 1;
  }
  return `${base}-${String(index)}`;
}

export function createDocument(db: Database, table: DocumentTable, slug: string) {
  return db.insert(documentTables[table]).values({ slug, title: '', wip: true });
}

export function createProject(db: Database, slug: string, category: string, start: YearMonth) {
  return db.insert(projects).values({
    category,
    progress: 'in-progress',
    slug,
    start,
    summary: { en: '', ko: '' },
    title: { en: '', ko: '' },
    wip: true,
  });
}

const entryTables = { notes, posts, projects };

export function movedWrites(
  db: Database,
  table: 'notes' | 'posts' | 'projects',
  from: string,
  to: string,
) {
  return [
    db.delete(redirects).where(and(eq(redirects.table, table), eq(redirects.from, to))),
    db
      .update(redirects)
      .set({ to })
      .where(and(eq(redirects.table, table), eq(redirects.to, from))),
    db
      .insert(redirects)
      .values({ from, table, to })
      .onConflictDoUpdate({ set: { to }, target: [redirects.table, redirects.from] }),
  ] as const;
}

export function removeWrites(db: Database, table: 'notes' | 'posts' | 'projects', slug: string) {
  const target = entryTables[table];
  return [
    db.delete(target).where(eq(target.slug, slug)),
    db.delete(redirects).where(and(eq(redirects.table, table), eq(redirects.to, slug))),
    db.delete(revisions).where(and(eq(revisions.table, table), eq(revisions.slug, slug))),
    db
      .delete(relations)
      .where(
        or(
          and(eq(relations.fromTable, table), eq(relations.fromSlug, slug)),
          and(eq(relations.toTable, table), eq(relations.toSlug, slug)),
        ),
      ),
  ] as const;
}

export interface TaxonomyInput {
  hue: Hue | null;
  icon: string;
  label: Localized<string>;
  slug: string;
}

type Moves = Record<string, string>;

export function categoryWrites(
  db: Database,
  items: TaxonomyInput[],
  removed: string[],
  moves: Moves,
) {
  const now = Temporal.Now.instant();
  return [
    ...items.map(({ slug, ...rest }, order) =>
      db
        .insert(projectCategories)
        .values({ ...rest, order, slug })
        .onConflictDoUpdate({
          set: { ...rest, order, updatedAt: now },
          target: projectCategories.slug,
        }),
    ),
    ...Object.entries(moves).map(([from, category]) =>
      db.update(projects).set({ category }).where(eq(projects.category, from)),
    ),
    ...removed.map((slug) => db.delete(projectCategories).where(eq(projectCategories.slug, slug))),
  ];
}

interface Linked {
  links: ContentLink[];
  slug: string;
}

function movedLinks(rows: Linked[], moves: Moves): Linked[] {
  return rows.flatMap(({ links, slug }) =>
    links.some(({ kind }) => moves[kind])
      ? [{ links: links.map((link) => ({ ...link, kind: moves[link.kind] ?? link.kind })), slug }]
      : [],
  );
}

export function linkKindWrites(
  db: Database,
  items: TaxonomyInput[],
  removed: string[],
  moves: Moves,
  linked: Record<'positions' | 'projects' | 'research', Linked[]>,
) {
  const now = Temporal.Now.instant();
  return [
    ...items.map(({ slug, ...rest }) =>
      db
        .insert(linkKinds)
        .values({ ...rest, slug })
        .onConflictDoUpdate({ set: { ...rest, updatedAt: now }, target: linkKinds.slug }),
    ),
    ...movedLinks(linked.positions, moves).map(({ links, slug }) =>
      db.update(positions).set({ links }).where(eq(positions.slug, slug)),
    ),
    ...movedLinks(linked.projects, moves).map(({ links, slug }) =>
      db.update(projects).set({ links }).where(eq(projects.slug, slug)),
    ),
    ...movedLinks(linked.research, moves).map(({ links, slug }) =>
      db.update(research).set({ links }).where(eq(research.slug, slug)),
    ),
    ...removed.map((slug) => db.delete(linkKinds).where(eq(linkKinds.slug, slug))),
  ];
}

export type ResearchValues = typeof research.$inferInsert;
export type PositionValues = typeof positions.$inferInsert;
export type AwardValues = typeof awards.$inferInsert;

export function researchUpdate(db: Database, original: string, values: ResearchValues) {
  return db.update(research).set(values).where(eq(research.slug, original));
}

export function positionUpdate(db: Database, original: string, values: PositionValues) {
  return db.update(positions).set(values).where(eq(positions.slug, original));
}

export function awardUpdate(db: Database, original: string, values: AwardValues) {
  return db.update(awards).set(values).where(eq(awards.slug, original));
}

const emptyResearch = { org: '', role: '', summary: '', title: '' };
const emptyPosition = { achievements: [], org: '', role: '' };
const emptyAward = { issuer: '', title: '' };

export function createRecord(
  db: Database,
  type: 'awards' | 'education' | 'experience' | 'research',
  slug: string,
  month: YearMonth,
) {
  switch (type) {
    case 'awards': {
      return db
        .insert(awards)
        .values({ date: month, slug, text: { en: emptyAward, ko: emptyAward }, wip: true });
    }
    case 'education':
    case 'experience': {
      return db.insert(positions).values({
        kind: type,
        slug,
        start: month,
        text: { en: emptyPosition, ko: emptyPosition },
        wip: true,
      });
    }
    case 'research': {
      return db
        .insert(research)
        .values({ slug, start: month, text: { en: emptyResearch, ko: emptyResearch }, wip: true });
    }
  }
}

const recordTargets = { awards, positions, research };

export function removeRecordWrites(
  db: Database,
  table: 'awards' | 'positions' | 'research',
  slug: string,
) {
  const target = recordTargets[table];
  return [
    db.delete(target).where(eq(target.slug, slug)),
    db
      .delete(relations)
      .where(
        or(
          and(eq(relations.fromTable, table), eq(relations.fromSlug, slug)),
          and(eq(relations.toTable, table), eq(relations.toSlug, slug)),
        ),
      ),
  ] as const;
}
