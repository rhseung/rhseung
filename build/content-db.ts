import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { getTableName } from 'drizzle-orm';
import { databases } from '../cloudflare.config';
import { applyMigrations, snapshotPath } from '../src/shared/db/local.server';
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
} from '../src/shared/db/schema';

type Row = Record<string, null | number | string>;

function isResult(value: unknown): value is { results: Row[] } {
  return (
    typeof value === 'object' &&
    value !== null &&
    'results' in value &&
    Array.isArray(value.results)
  );
}

function readRows(databaseId: string, table: string): Row[] {
  const profile = process.env['CF_PROFILE'];
  const output = execFileSync(
    'bunx',
    [
      'cf',
      'd1',
      'query',
      databaseId,
      '--sql',
      `select * from "${table}"`,
      ...(profile ? ['--profile', profile] : []),
    ],
    { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 },
  );
  const parsed: unknown = JSON.parse(output);
  if (!Array.isArray(parsed) || !isResult(parsed[0])) {
    throw new Error(`unexpected cf d1 query output for ${table}`);
  }
  return parsed[0].results;
}

export function snapshot(mode: keyof typeof databases, path = snapshotPath) {
  rmSync(path, { force: true });
  mkdirSync(dirname(path), { recursive: true });
  const client = new DatabaseSync(path);
  applyMigrations(client);
  const tables = [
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
  ];
  const counts: Record<string, number> = {};
  for (const table of tables) {
    const name = getTableName(table);
    const rows = readRows(databases[mode].id, name);
    client.exec(`delete from "${name}"`);
    for (const row of rows) {
      const columns = Object.keys(row);
      client
        .prepare(
          `insert into "${name}" (${columns.map((column) => `"${column}"`).join(', ')}) values (${columns.map(() => '?').join(', ')})`,
        )
        .run(...Object.values(row));
    }
    counts[name] = rows.length;
  }
  client.close();
  return counts;
}

if (import.meta.main) {
  const mode = process.argv.includes('--staging') ? 'staging' : 'production';
  const counts = snapshot(mode);
  process.stdout.write(`content-db: ${mode} -> ${snapshotPath} ${JSON.stringify(counts)}\n`);
}
