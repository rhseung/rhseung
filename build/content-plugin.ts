import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Root } from 'hast';
import type { Plugin } from 'vite';
import type { Localized } from '../src/shared/db/columns';
import type {
  NoteBody,
  NoteEntry,
  PostEntry,
  Project,
  RenderedBody,
} from '../src/shared/db/content-types';
import type { Database } from '../src/shared/db/database';
import { openMemory, openSnapshot, snapshotPath } from '../src/shared/db/local.server';
import {
  listAwards,
  listLinkKinds,
  listNotes,
  listPositions,
  listPosts,
  listProjectCategories,
  listProjects,
  listRedirects,
  listRelations,
  listResearch,
} from '../src/shared/db/queries';
import { documentToTree } from '../src/shared/lib/document';
import type { Mention } from '../src/shared/lib/markdown';
import { collectBacklinks, noteMentions, outline } from '../src/shared/lib/markdown';
import { Temporal } from '../src/shared/lib/temporal';
import { snapshot } from './content-db';
import { fetchContributions } from './contributions';
import { resolveIcon } from './icons';
import { moduleSource } from './module-source';

const moduleId = 'virtual:content';

async function renderBodies(projects: Project[]) {
  const bodies: Record<string, Partial<Localized<Root>>> = {};
  for (const { body, slug } of projects) {
    const trees: Partial<Localized<Root>> = {};
    if (body.ko) {
      trees.ko = await documentToTree(body.ko);
    }
    if (body.en) {
      trees.en = await documentToTree(body.en);
    }
    bodies[slug] = trees;
  }
  return bodies;
}
async function renderNotes(db: Database) {
  const notes = await listNotes(db);
  const titles = new Map(notes.map((note) => [note.slug, note.title]));
  const bodies: Record<string, NoteBody> = {};
  const entries: NoteEntry[] = [];
  const linked: { mentions: Mention[]; slug: string; title: string }[] = [];
  for (const { body, ...note } of notes) {
    const tree = await documentToTree(body, { notes: titles });
    bodies[note.slug] = { backlinks: [], outline: outline(tree), tree };
    entries.push(note);
    linked.push({ mentions: noteMentions(tree), slug: note.slug, title: note.title });
  }
  for (const [slug, links] of collectBacklinks(linked)) {
    const body = bodies[slug];
    if (body) {
      body.backlinks = links;
    }
  }
  return { bodies, entries };
}

async function renderPosts(db: Database) {
  const posts = await listPosts(db);
  const bodies: Record<string, RenderedBody> = {};
  const entries: PostEntry[] = [];
  for (const { body, ...post } of posts) {
    const tree = await documentToTree(body);
    bodies[post.slug] = { outline: outline(tree), tree };
    entries.push(post);
  }
  return { bodies, entries };
}

const resolvedId = `\0${moduleId}`;

export function content(): Plugin {
  let root = process.cwd();
  let mode = 'production';
  let exported = false;
  return {
    buildStart() {
      if (process.env['WORKERS_CI'] === '1' && !exported) {
        exported = true;
        const counts = snapshot(mode === 'staging' ? 'staging' : 'production');
        this.info(`exported ${mode} D1: ${JSON.stringify(counts)}`);
      }
    },
    configResolved(config) {
      mode = config.mode;
      root = config.root;
    },
    async load(id) {
      if (id !== resolvedId) {
        return null;
      }
      const hasSnapshot = existsSync(snapshotPath);
      if (!hasSnapshot) {
        this.warn(`${snapshotPath} is missing; building with no content. Run bun run db:snapshot.`);
      }
      const db = hasSnapshot ? openSnapshot() : openMemory().db;
      const projects = await listProjects(db);
      const projectBodies = await renderBodies(projects);
      const posts = await renderPosts(db);
      const notes = await renderNotes(db);
      return moduleSource(
        {
          awards: await listAwards(db),
          builtAt: Temporal.Now.instant(),
          contributions: await fetchContributions((message) => this.warn(message)),
          linkKinds: await Promise.all(
            (await listLinkKinds(db)).map(async (kind) => ({
              ...kind,
              icon: await resolveIcon(kind.icon),
            })),
          ),
          noteBodies: notes.bodies,
          notes: notes.entries,
          positions: await listPositions(db),
          postBodies: posts.bodies,
          posts: posts.entries,
          projectBodies,
          projectCategories: await listProjectCategories(db),
          projects,
          redirects: await listRedirects(db),
          relations: await listRelations(db),
          research: await listResearch(db),
        },
        resolve(root, 'src/shared/lib/temporal/index.ts'),
      );
    },
    name: 'content',
    resolveId(id) {
      return id === moduleId ? resolvedId : null;
    },
  };
}
