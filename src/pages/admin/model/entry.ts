import type { JSONContent } from '@tiptap/core';
import { z } from 'zod/mini';
import type { YearMonth } from '@/shared/db';
import type { TaxonomyItem } from './taxonomy';

export const editableKinds = ['notes', 'posts', 'projects'] as const;
export type EditableKind = (typeof editableKinds)[number];
export const documentKinds = ['notes', 'posts'] as const;
export type DocumentKind = (typeof documentKinds)[number];

export function isEditableKind(kind: string): kind is EditableKind {
  return editableKinds.some((each) => each === kind);
}

export const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const document = z.custom<JSONContent>(
  (value) => typeof value === 'object' && value !== null && 'type' in value && value.type === 'doc',
);
const localized = z.object({ en: z.string(), ko: z.string() });
const title = z.string().check(z.trim(), z.minLength(1));
const yearMonth = z.custom<YearMonth>(
  (value) =>
    typeof value === 'object' &&
    value !== null &&
    'year' in value &&
    typeof value.year === 'number' &&
    (!('month' in value) || typeof value.month === 'number'),
);
const slug = z.string().check(z.regex(slugPattern));

export const documentInput = z.object({
  body: document,
  slug,
  summary: z.string(),
  tags: z.array(z.string().check(z.minLength(1))),
  title,
  wip: z.boolean(),
});

export const projectInput = z.object({
  category: z.string(),
  cover: z.nullable(z.string()),
  end: z.nullable(yearMonth),
  links: z.array(z.object({ kind: z.string(), url: z.string() })),
  pinned: z.boolean(),
  progress: z.enum(['in-progress', 'done']),
  slug,
  start: yearMonth,
  summary: localized,
  title: z.object({ en: z.string(), ko: title }),
  wip: z.boolean(),
});

export const saveInput = z.discriminatedUnion('kind', [
  z.object({ input: documentInput, kind: z.enum(documentKinds), original: z.string() }),
  z.object({ input: projectInput, kind: z.literal('projects'), original: z.string() }),
]);

export type DocumentEntry = z.infer<typeof documentInput> & {
  kind: 'notes' | 'posts';
  publishedAt: null | number;
};
export type ProjectEntry = z.infer<typeof projectInput> & { kind: 'projects' };
export type AdminEntry = DocumentEntry | ProjectEntry;

export interface EditorContext {
  categories: { label: string; slug: string }[];
  linkKinds: { icon: string; label: string; slug: string }[];
  notes: { slug: string; title: string }[];
  slugs: string[];
  tags: string[];
  taxonomy: { categories: TaxonomyItem[]; linkKinds: TaxonomyItem[] };
}

export function untitled(entry: AdminEntry) {
  return (entry.kind === 'projects' ? entry.title.ko : entry.title).trim() === '';
}
