import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Root } from 'hast';
import type { Plugin } from 'vite';
import type { Localized } from '../src/shared/db/columns';
import type { Project } from '../src/shared/db/content-types';
import { openMemory, openSnapshot, snapshotPath } from '../src/shared/db/local.server';
import {
  listAwards,
  listLinkKinds,
  listNotes,
  listPositions,
  listProjectCategories,
  listProjects,
  listRelations,
} from '../src/shared/db/queries';
import { markdownToTree } from '../src/shared/lib/markdown';
import { resolveIcon } from './icons';
import { moduleSource } from './module-source';

const moduleId = 'virtual:content';

async function renderBodies(projects: Project[]) {
  const bodies: Record<string, Partial<Localized<Root>>> = {};
  for (const { body, slug } of projects) {
    const trees: Partial<Localized<Root>> = {};
    if (body.ko) {
      trees.ko = await markdownToTree(body.ko);
    }
    if (body.en) {
      trees.en = await markdownToTree(body.en);
    }
    bodies[slug] = trees;
  }
  return bodies;
}
const resolvedId = `\0${moduleId}`;

export function content(): Plugin {
  let root = process.cwd();
  return {
    configResolved(config) {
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
      return moduleSource(
        {
          awards: await listAwards(db),
          linkKinds: await Promise.all(
            (await listLinkKinds(db)).map(async (kind) => ({
              ...kind,
              icon: await resolveIcon(kind.icon),
            })),
          ),
          notes: await listNotes(db),
          positions: await listPositions(db),
          projectBodies,
          projectCategories: await listProjectCategories(db),
          projects,
          relations: await listRelations(db),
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
