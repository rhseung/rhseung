import { createServerFn } from '@tanstack/react-start';
import { getSchema } from '@tiptap/core';
import type { JSONContent } from '@tiptap/core';
import { env } from 'cloudflare:workers';
import { z } from 'zod/mini';
import type { AdminContent } from '@/shared/db';
import { builtAt } from '@/shared/db';
import {
  awardUpdate,
  categoryWrites,
  createDocument,
  createProject,
  createRecord,
  documentWrites,
  freeSlug,
  getDocumentEntry,
  getLatestRevision,
  getProjectEntry,
  getRecord,
  getRevision,
  linkKindWrites,
  listAdminContent,
  listRevisions,
  movedWrites,
  relinkWrites,
  openD1,
  positionUpdate,
  projectWrites,
  removeRecordWrites,
  removeWrites,
  researchUpdate,
} from '@/shared/db/index.server';
import { documentExtensions } from '@/shared/lib/document/schema';
import { notFoundError } from '@/shared/lib/route';
import { Temporal } from '@/shared/lib/temporal';
import { lastDuration, typicalDuration } from '../model/deploy';
import type { AdminEntry, EditorContext } from '../model/entry';
import { documentInput, documentKinds, editableKinds, saveInput } from '../model/entry';
import { adminKindIds } from '../model/kinds';
import { adminOverview, changedSince } from '../model/overview';
import type { AdminRecord } from '../model/record';
import { recordSave, recordTables, recordTypes, tableOfType } from '../model/record';
import { adminList } from '../model/rows';
import { removedSlugs, taxonomySave } from '../model/taxonomy';
import { adminOnly } from './access';
import { buildLogUrl, buildsConfigured, listBuilds } from './builds';

const schema = getSchema(documentExtensions);

function usedLinkKinds(content: AdminContent) {
  return new Set(
    [...content.projects, ...content.research, ...content.positions].flatMap((item) =>
      item.links.map((link) => link.kind),
    ),
  );
}

function taxonomyOf(content: AdminContent) {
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
  .handler(async () => {
    const content = await listAdminContent(openD1(env.DB));
    return {
      ...adminOverview(content),
      deploy: {
        built: builtAt.epochMilliseconds,
        pending: changedSince(content, builtAt),
        ready: Boolean(env.DEPLOY_HOOK),
      },
    };
  });

export const deploySite = createServerFn({ method: 'POST' })
  .middleware([adminOnly])
  .handler(async () => {
    if (!env.DEPLOY_HOOK) {
      throw new Error('no deploy hook');
    }
    const response = await fetch(env.DEPLOY_HOOK, { method: 'POST' });
    if (!response.ok) {
      throw new Error(`deploy hook answered ${String(response.status)}`);
    }
    return { tracked: buildsConfigured() };
  });

export const getDeployProgress = createServerFn({ method: 'GET' })
  .middleware([adminOnly])
  .handler(async () => {
    if (!buildsConfigured()) {
      return null;
    }
    const builds = await listBuilds();
    const latest = builds[0] ?? null;
    return {
      expected: typicalDuration(builds),
      last: lastDuration(builds),
      latest: latest ? { ...latest, log: buildLogUrl(latest.id) } : null,
    };
  });

export const getAdminList = createServerFn({ method: 'GET' })
  .middleware([adminOnly])
  .validator(z.object({ kind: z.enum(adminKindIds) }))
  .handler(async ({ data }) => adminList(data.kind, await listAdminContent(openD1(env.DB))));

export const getAdminEntry = createServerFn({ method: 'GET' })
  .middleware([adminOnly])
  .validator(z.object({ kind: z.enum(editableKinds), slug: z.string() }))
  .handler(async ({ data }): Promise<{ context: EditorContext; entry: AdminEntry }> => {
    const db = openD1(env.DB);
    const content = await listAdminContent(db);
    const context: EditorContext = {
      categories: content.categories.map((item) => ({ label: item.label.ko, slug: item.slug })),
      linkKinds: content.linkKinds.map(({ icon, label, slug }) => ({
        icon,
        label: label.ko,
        slug,
      })),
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
      const { category, cover, end, links, pinned, progress, slug, start, summary, title, wip } =
        row;
      return {
        context,
        entry: {
          category,
          cover,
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
      const existing = await getProjectEntry(db, original);
      if (!existing) {
        throw notFoundError();
      }
      await db.batch([
        ...projectWrites(db, original, data.input),
        ...(input.slug !== original && !existing.wip
          ? movedWrites(db, 'projects', original, input.slug)
          : []),
      ]);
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
    await db.batch([
      ...documentWrites(db, data.kind, original, data.input, publishedAt, latest, now),
      ...(input.slug !== original && existing.publishedAt !== null
        ? movedWrites(db, data.kind, original, input.slug)
        : []),
    ]);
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

export interface RecordContext {
  linkKinds: EditorContext['linkKinds'];
  slugs: string[];
  taxonomy: EditorContext['taxonomy']['linkKinds'];
}

function recordOf(found: NonNullable<Awaited<ReturnType<typeof getRecord>>>): AdminRecord {
  switch (found.table) {
    case 'awards': {
      const { date, slug, text, wip } = found.row;
      return { date, slug, table: 'awards', text, wip };
    }
    case 'positions': {
      const { end, kind, links, logo, slug, start, text, wip } = found.row;
      return { end, kind, links, logo, slug, start, table: 'positions', text, wip };
    }
    case 'research': {
      const { end, links, slug, start, text, wip } = found.row;
      return { end, links, slug, start, table: 'research', text, wip };
    }
  }
}

function withoutBlank<T extends { summary?: string | undefined }>(text: T) {
  const { summary, ...rest } = text;
  return summary === undefined ? rest : { ...rest, summary };
}

export const getAdminRecord = createServerFn({ method: 'GET' })
  .middleware([adminOnly])
  .validator(z.object({ slug: z.string(), table: z.enum(recordTables) }))
  .handler(async ({ data }): Promise<{ context: RecordContext; record: AdminRecord }> => {
    const db = openD1(env.DB);
    const content = await listAdminContent(db);
    const found = await getRecord(db, data.table, data.slug);
    if (!found) {
      throw notFoundError();
    }
    return {
      context: {
        linkKinds: content.linkKinds.map(({ icon, label, slug }) => ({
          icon,
          label: label.ko,
          slug,
        })),
        slugs: content[data.table].map((item) => item.slug),
        taxonomy: taxonomyOf(content).linkKinds,
      },
      record: recordOf(found),
    };
  });

export const saveAdminRecord = createServerFn({ method: 'POST' })
  .middleware([adminOnly])
  .validator(recordSave)
  .handler(async ({ data }) => {
    const db = openD1(env.DB);
    if (data.input.slug !== data.original && (await getRecord(db, data.table, data.input.slug))) {
      throw new Error('slug taken');
    }
    const relinked = relinkWrites(db, data.table, data.original, data.input.slug);
    switch (data.table) {
      case 'awards': {
        const { en, ko } = data.input.text;
        await db.batch([
          awardUpdate(db, data.original, {
            ...data.input,
            text: { en: withoutBlank(en), ko: withoutBlank(ko) },
          }),
          ...relinked,
        ]);
        break;
      }
      case 'positions': {
        const { en, ko } = data.input.text;
        await db.batch([
          positionUpdate(db, data.original, {
            ...data.input,
            text: { en: withoutBlank(en), ko: withoutBlank(ko) },
          }),
          ...relinked,
        ]);
        break;
      }
      case 'research': {
        await db.batch([researchUpdate(db, data.original, data.input), ...relinked]);
        break;
      }
    }
    return { table: data.table };
  });

export const createAdminRecord = createServerFn({ method: 'POST' })
  .middleware([adminOnly])
  .validator(z.object({ type: z.enum(recordTypes) }))
  .handler(async ({ data }) => {
    const db = openD1(env.DB);
    const content = await listAdminContent(db);
    const slug = freeSlug(content[tableOfType(data.type)].map((item) => item.slug));
    const today = Temporal.Now.plainDateISO('Asia/Seoul');
    await createRecord(db, data.type, slug, { month: today.month, year: today.year });
    return { slug };
  });

export const deleteAdminRecord = createServerFn({ method: 'POST' })
  .middleware([adminOnly])
  .validator(z.object({ slug: z.string(), table: z.enum(recordTables) }))
  .handler(async ({ data }) => {
    const db = openD1(env.DB);
    await db.batch(removeRecordWrites(db, data.table, data.slug));
    return { table: data.table };
  });

const revisionOf = z.object({ kind: z.enum(documentKinds), slug: z.string() });

export const listAdminRevisions = createServerFn({ method: 'GET' })
  .middleware([adminOnly])
  .validator(revisionOf)
  .handler(async ({ data }) =>
    (await listRevisions(openD1(env.DB), data.kind, data.slug)).map((row) => ({
      createdAt: row.createdAt.epochMilliseconds,
      id: row.id,
    })),
  );

export const getAdminRevision = createServerFn({ method: 'GET' })
  .middleware([adminOnly])
  .validator(
    z.object({
      id: z.number(),
      kind: z.enum(documentKinds),
      slug: z.string(),
    }),
  )
  .handler(async ({ data }) => {
    const row = await getRevision(openD1(env.DB), data.kind, data.slug, data.id);
    if (!row) {
      throw notFoundError();
    }
    return { body: documentInput.shape.body.parse(JSON.parse(row.body)), kind: data.kind };
  });
