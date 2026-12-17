import { createServerFn } from '@tanstack/react-start';
import { getSchema } from '@tiptap/core';
import type { JSONContent } from '@tiptap/core';
import { env } from 'cloudflare:workers';
import { z } from 'zod/mini';
import {
  categoryWrites,
  createDocument,
  createProject,
  documentWrites,
  freeSlug,
  getDocumentEntry,
  getLatestRevision,
  getProjectEntry,
  linkKindWrites,
  listAdminContent,
  openD1,
  projectWrites,
  removeWrites,
} from '@/shared/db/index.server';
import { documentExtensions } from '@/shared/lib/document/schema';
import { notFoundError } from '@/shared/lib/route';
import { Temporal } from '@/shared/lib/temporal';
import type { AdminEntry, EditorContext } from '../model/entry';
import { editableKinds, saveInput } from '../model/entry';
import { adminKindIds } from '../model/kinds';
import { adminOverview, adminRows } from '../model/rows';
import { removedSlugs, taxonomySave } from '../model/taxonomy';
import { adminOnly } from './access';

const schema = getSchema(documentExtensions);

type Content = Awaited<ReturnType<typeof listAdminContent>>;

function usedLinkKinds(content: Content) {
  return new Set(
    [...content.projects, ...content.research, ...content.positions].flatMap((item) =>
      item.links.map((link) => link.kind),
    ),
  );
}

function taxonomyOf(content: Content) {
  const usedCategories = new Set(content.projects.map((project) => project.category));
  const usedKinds = usedLinkKinds(content);
  return {
    categories: content.categories.map(({ label, slug }) => ({
      label,
      slug,
      used: usedCategories.has(slug),
    })),
    linkKinds: content.linkKinds.map(({ icon, label, slug }) => ({
      icon,
      label,
      slug,
      used: usedKinds.has(slug),
    })),
  };
}

function checkDocument(document: JSONContent | undefined) {
  if (document) {
    schema.nodeFromJSON(document).check();
  }
}

export const getAdminOverview = createServerFn({ method: 'GET' })
  .middleware([adminOnly])
  .handler(async () => adminOverview(await listAdminContent(openD1(env.DB))));

export const getAdminRows = createServerFn({ method: 'GET' })
  .middleware([adminOnly])
  .validator(z.object({ kind: z.enum(adminKindIds) }))
  .handler(async ({ data }) => adminRows(data.kind, await listAdminContent(openD1(env.DB))));

export const getAdminEntry = createServerFn({ method: 'GET' })
  .middleware([adminOnly])
  .validator(z.object({ kind: z.enum(editableKinds), slug: z.string() }))
  .handler(async ({ data }): Promise<{ context: EditorContext; entry: AdminEntry }> => {
    const db = openD1(env.DB);
    const content = await listAdminContent(db);
    const context: EditorContext = {
      categories: content.categories.map((item) => ({ label: item.label.ko, slug: item.slug })),
      linkKinds: content.linkKinds.map((item) => ({ label: item.label.ko, slug: item.slug })),
      notes: content.notes.map((item) => ({ slug: item.slug, title: item.title })),
      slugs: content[data.kind].map((item) => item.slug),
      tags: [...new Set([...content.posts, ...content.notes].flatMap((item) => item.tags))],
      taxonomy: taxonomyOf(content),
    };
    if (data.kind === 'projects') {
      const row = await getProjectEntry(db, data.slug);
      if (!row) {
        throw notFoundError();
      }
      const { body, category, end, links, pinned, progress, slug, start, summary, title, wip } =
        row;
      return {
        context,
        entry: {
          body,
          category,
          end,
          kind: 'projects',
          links,
          pinned,
          progress,
          slug,
          start,
          summary,
          title,
          wip,
        },
      };
    }
    const row = await getDocumentEntry(db, data.kind, data.slug);
    if (!row) {
      throw notFoundError();
    }
    return {
      context,
      entry: {
        body: row.body,
        kind: data.kind,
        publishedAt: row.publishedAt?.epochMilliseconds ?? null,
        slug: row.slug,
        summary: row.summary,
        tags: row.tags,
        title: row.title,
        wip: row.wip,
      },
    };
  });

export const saveAdminEntry = createServerFn({ method: 'POST' })
  .middleware([adminOnly])
  .validator(saveInput)
  .handler(async ({ data }) => {
    const db = openD1(env.DB);
    const { input, original } = data;
    if (input.slug !== original) {
      const taken =
        data.kind === 'projects'
          ? await getProjectEntry(db, input.slug)
          : await getDocumentEntry(db, data.kind, input.slug);
      if (taken) {
        throw new Error('slug taken');
      }
    }
    if (data.kind === 'projects') {
      const { en, ko } = data.input.body;
      checkDocument(ko);
      checkDocument(en);
      const body = { ...(ko ? { ko } : null), ...(en ? { en } : null) };
      const latest = await getLatestRevision(db, 'projects', original);
      await db.batch(
        projectWrites(db, original, { ...data.input, body }, latest, Temporal.Now.instant()),
      );
      return { publishedAt: null };
    }
    checkDocument(data.input.body);
    const existing = await getDocumentEntry(db, data.kind, original);
    if (!existing) {
      throw notFoundError();
    }
    const now = Temporal.Now.instant();
    const publishedAt = existing.publishedAt ?? (data.input.wip ? null : now);
    const latest = await getLatestRevision(db, data.kind, original);
    await db.batch(documentWrites(db, data.kind, original, data.input, publishedAt, latest, now));
    return { publishedAt: publishedAt?.epochMilliseconds ?? null };
  });

export const createAdminEntry = createServerFn({ method: 'POST' })
  .middleware([adminOnly])
  .validator(z.object({ kind: z.enum(editableKinds) }))
  .handler(async ({ data }) => {
    const db = openD1(env.DB);
    const content = await listAdminContent(db);
    const slug = freeSlug(content[data.kind].map((item) => item.slug));
    if (data.kind === 'projects') {
      const today = Temporal.Now.plainDateISO('Asia/Seoul');
      const [category] = content.categories;
      if (!category) {
        throw new Error('no project category');
      }
      await createProject(db, slug, category.slug, { month: today.month, year: today.year });
    } else {
      await createDocument(db, data.kind, slug);
    }
    return { kind: data.kind, slug };
  });

export const deleteAdminEntry = createServerFn({ method: 'POST' })
  .middleware([adminOnly])
  .validator(z.object({ kind: z.enum(editableKinds), slug: z.string() }))
  .handler(async ({ data }) => {
    const db = openD1(env.DB);
    await db.batch(removeWrites(db, data.kind, data.slug));
    return { kind: data.kind };
  });

export const saveTaxonomy = createServerFn({ method: 'POST' })
  .middleware([adminOnly])
  .validator(taxonomySave)
  .handler(async ({ data }) => {
    const db = openD1(env.DB);
    const content = await listAdminContent(db);
    const current = taxonomyOf(content)[data.kind];
    const removed = removedSlugs(
      current.map(({ slug }) => slug),
      data.items,
    );
    if (current.some(({ slug, used }) => used && removed.includes(slug))) {
      throw new Error('a used item cannot be removed');
    }
    const [first, ...rest] =
      data.kind === 'categories'
        ? categoryWrites(db, data.items, removed)
        : linkKindWrites(db, data.items, removed);
    if (first) {
      await db.batch([first, ...rest]);
    }
    return { kind: data.kind };
  });
