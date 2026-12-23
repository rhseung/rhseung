import { index, primaryKey, snakeCase } from 'drizzle-orm/sqlite-core';
import { hues } from '../styles/palette';
import type { Localized } from './columns';
import {
  document,
  emptyDocument,
  instant,
  integer,
  json,
  text,
  timestamps,
  wip,
  yearMonth,
} from './columns';

export const contentTables = [
  'awards',
  'notes',
  'positions',
  'posts',
  'projects',
  'research',
] as const;
export const projectProgress = ['in-progress', 'done'] as const;
export const positionKinds = ['experience', 'education'] as const;

export interface ContentLink {
  kind: string;
  url: string;
}

export const linkKinds = snakeCase.table('link_kinds', {
  hue: text({ enum: hues }),
  icon: text().notNull(),
  label: json<Localized<string>>().notNull(),
  slug: text().primaryKey(),
  ...timestamps(),
});

export const projectCategories = snakeCase.table('project_categories', {
  hue: text({ enum: hues }),
  icon: text().notNull().default('keyline-icons:shapes'),
  label: json<Localized<string>>().notNull(),
  order: integer().notNull().default(0),
  slug: text().primaryKey(),
  ...timestamps(),
});

export const projects = snakeCase.table('projects', {
  category: text()
    .notNull()
    .references(() => projectCategories.slug),
  cover: text(),
  end: yearMonth(),
  links: json<ContentLink[]>().notNull().default([]),
  pinned: integer({ mode: 'boolean' }).notNull().default(false),
  progress: text({ enum: projectProgress }).notNull(),
  slug: text().primaryKey(),
  start: yearMonth().notNull(),
  summary: json<Localized<string>>().notNull(),
  title: json<Localized<string>>().notNull(),
  wip: wip(),
  ...timestamps(),
});

export const notes = snakeCase.table(
  'notes',
  {
    body: document().notNull().default(emptyDocument),
    publishedAt: instant(),
    slug: text().primaryKey(),
    summary: text().notNull().default(''),
    tags: json<string[]>().notNull().default([]),
    title: text().notNull(),
    wip: wip(),
    ...timestamps(),
  },
  (table) => [index('notes_published_at').on(table.publishedAt)],
);

export const posts = snakeCase.table(
  'posts',
  {
    body: document().notNull().default(emptyDocument),
    publishedAt: instant(),
    slug: text().primaryKey(),
    summary: text().notNull().default(''),
    tags: json<string[]>().notNull().default([]),
    title: text().notNull(),
    wip: wip(),
    ...timestamps(),
  },
  (table) => [index('posts_published_at').on(table.publishedAt)],
);

export const positions = snakeCase.table('positions', {
  end: yearMonth(),
  kind: text({ enum: positionKinds }).notNull(),
  links: json<ContentLink[]>().notNull().default([]),
  logo: text(),
  slug: text().primaryKey(),
  start: yearMonth().notNull(),
  text: json<
    Localized<{ achievements: string[]; org: string; role: string; summary?: string }>
  >().notNull(),
  wip: wip(),
  ...timestamps(),
});

export const awards = snakeCase.table('awards', {
  date: yearMonth().notNull(),
  slug: text().primaryKey(),
  text: json<Localized<{ issuer: string; summary?: string; title: string }>>().notNull(),
  wip: wip(),
  ...timestamps(),
});

export const research = snakeCase.table('research', {
  end: yearMonth(),
  links: json<ContentLink[]>().notNull().default([]),
  slug: text().primaryKey(),
  start: yearMonth().notNull(),
  text: json<Localized<{ org: string; role: string; summary: string; title: string }>>().notNull(),
  wip: wip(),
  ...timestamps(),
});

export const relations = snakeCase.table(
  'relations',
  {
    fromSlug: text().notNull(),
    fromTable: text({ enum: contentTables }).notNull(),
    toSlug: text().notNull(),
    toTable: text({ enum: contentTables }).notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.fromTable, table.fromSlug, table.toTable, table.toSlug] }),
  ],
);

export const revisions = snakeCase.table(
  'revisions',
  {
    body: text().notNull(),
    createdAt: timestamps().createdAt,
    id: integer().primaryKey({ autoIncrement: true }),
    slug: text().notNull(),
    table: text({ enum: ['notes', 'posts', 'projects'] }).notNull(),
  },
  (table) => [index('revisions_entry').on(table.table, table.slug)],
);

export const redirects = snakeCase.table(
  'redirects',
  {
    from: text().notNull(),
    table: text({ enum: ['notes', 'posts', 'projects'] }).notNull(),
    to: text().notNull(),
  },
  (table) => [primaryKey({ columns: [table.table, table.from] })],
);
