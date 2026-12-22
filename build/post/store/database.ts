import { DatabaseSync } from 'node:sqlite';
import { z } from 'zod/mini';
import { databases } from '../../../cloudflare.config';
import { cf } from '../../cf';
import { localDatabaseFile } from '../../local-d1-file';
import { postRow } from '../model/post';
import type { Statement } from '../model/writes';

export const targets = ['local', 'production'] as const;
export type Target = (typeof targets)[number];

const output = z.array(z.object({ results: z.array(z.unknown()) }));

function runLocal(statements: Statement[]) {
  const client = new DatabaseSync(localDatabaseFile());
  try {
    client.exec('begin immediate');
    const results = statements.map(({ params, sql }) => client.prepare(sql).all(...params));
    client.exec('commit');
    return results;
  } finally {
    client.close();
  }
}

function runProduction(statements: Statement[]) {
  const printed = cf(
    ['d1', 'query', databases.production.id, '--batch', JSON.stringify(statements)],
    { maxBuffer: 256 * 1024 * 1024, stdio: 'pipe' },
  );
  return output.parse(JSON.parse(printed)).map(({ results }) => results);
}

const runners = { local: runLocal, production: runProduction };

export function readPost(target: Target, slug: string) {
  const [rows = []] = runners[target]([
    {
      params: [slug],
      sql: 'select body, summary, tags, title, updated_at from posts where slug = ?',
    },
  ]);
  const [row] = rows;
  if (!row) {
    throw new Error(`no post "${slug}" in ${target}`);
  }
  return postRow.parse(row);
}

export function writePost(target: Target, statements: Statement[]) {
  runners[target](statements);
}
