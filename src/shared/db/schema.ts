import { index, snakeCase } from 'drizzle-orm/sqlite-core';
import type { Localized } from './columns';
import { instant, integer, json, publishState, text, timestamps, yearMonth } from './columns';

export const projectCategories = ['service', 'graphics', 'library', 'lab'] as const;
export const projectStatuses = ['active', 'shipped'] as const;
export const positionKinds = ['experience', 'education'] as const;
export const researchKinds = ['paper', 'project'] as const;

export interface Links {
  demo?: string;
  package?: string;
  paper?: string;
  repo?: string;
  site?: string;
}

export const projects = snakeCase.table('projects', {
  awards: json<string[]>().notNull().default([]),
  body: json<Partial<Localized<string>>>().notNull().default({}),
  category: text({ enum: projectCategories }).notNull(),
  cover: text(),
  end: yearMonth(),
  links: json<Links>().notNull().default({}),
  slug: text().primaryKey(),
  stack: json<string[]>().notNull().default([]),
  start: yearMonth().notNull(),
  state: publishState(),
  status: text({ enum: projectStatuses }).notNull(),
  text: json<Localized<{ coverAlt?: string; summary: string; title: string }>>().notNull(),
  ...timestamps(),
});

export const notes = snakeCase.table(
  'notes',
  {
    body: text().notNull().default(''),
    publishedAt: instant(),
    slug: text().primaryKey(),
    state: publishState(),
    summary: text().notNull().default(''),
    tags: json<string[]>().notNull().default([]),
    title: text().notNull(),
    ...timestamps(),
  },
  (table) => [index('notes_published_at').on(table.publishedAt)],
);

export const posts = snakeCase.table(
  'posts',
  {
    body: text().notNull().default(''),
    publishedAt: instant(),
    slug: text().primaryKey(),
    state: publishState(),
    summary: text().notNull().default(''),
    tags: json<string[]>().notNull().default([]),
    title: text().notNull(),
    ...timestamps(),
  },
  (table) => [index('posts_published_at').on(table.publishedAt)],
);

export const positions = snakeCase.table('positions', {
  end: yearMonth(),
  kind: text({ enum: positionKinds }).notNull(),
  links: json<Links>().notNull().default({}),
  logo: text(),
  slug: text().primaryKey(),
  start: yearMonth().notNull(),
  state: publishState(),
  text: json<
    Localized<{ achievements: string[]; org: string; role: string; summary?: string }>
  >().notNull(),
  ...timestamps(),
});

export const awards = snakeCase.table('awards', {
  date: yearMonth().notNull(),
  slug: text().primaryKey(),
  state: publishState(),
  text: json<Localized<{ issuer: string; summary?: string; title: string }>>().notNull(),
  ...timestamps(),
});

export const research = snakeCase.table('research', {
  end: yearMonth(),
  kind: text({ enum: researchKinds }).notNull(),
  links: json<Links>().notNull().default({}),
  slug: text().primaryKey(),
  start: yearMonth().notNull(),
  state: publishState(),
  text: json<Localized<{ org: string; role: string; summary: string; title: string }>>().notNull(),
  ...timestamps(),
});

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
