import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Plugin } from 'vite';
import { openMemory, openSnapshot, snapshotPath } from '../src/shared/db/local.server';
import { listAwards, listNotes, listPositions, listProjects } from '../src/shared/db/queries';
import { moduleSource } from './module-source';

const moduleId = 'virtual:content';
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
      return moduleSource(
        {
          awards: await listAwards(db),
          notes: await listNotes(db),
          positions: await listPositions(db),
          projects: await listProjects(db),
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
