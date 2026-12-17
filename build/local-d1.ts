import { execFileSync } from 'node:child_process';
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { getTableName } from 'drizzle-orm';
import { databases } from '../cloudflare.config';
import { snapshotPath } from '../src/shared/db/local.server';
import {
  awards,
  linkKinds,
  notes,
  positions,
  posts,
  projectCategories,
  projects,
  relations,
  research,
  revisions,
} from '../src/shared/db/schema';

const stateFolder = '.cloudflare/state/v3/d1/miniflare-D1DatabaseObject';

function localDatabaseFile() {
  const files = readdirSync(stateFolder)
    .filter((name) => name.endsWith('.sqlite') && name !== 'metadata.sqlite')
    .map((name) => join(stateFolder, name))
    .toSorted((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs);
  const [newest] = files;
  if (!newest) {
    throw new Error(`no local D1 database in ${stateFolder}`);
  }
  return newest;
}

execFileSync(
  'cf',
  [
    'd1',
    'migrations',
    'apply',
    databases.production.id,
    '--local',
    '--dir',
    'drizzle',
    '--pattern',
    'drizzle/*/migration.sql',
  ],
  { stdio: 'inherit' },
);

const client = new DatabaseSync(localDatabaseFile());
client.exec(`attach database '${snapshotPath}' as snapshot`);
const tables = [
  awards,
  linkKinds,
  notes,
  positions,
  posts,
  projectCategories,
  projects,
  relations,
  research,
  revisions,
].map((table) => getTableName(table));
client.exec('pragma foreign_keys = off');
for (const name of tables) {
  client.exec(
    `delete from main."${name}"; insert into main."${name}" select * from snapshot."${name}"`,
  );
}
client.close();
process.stdout.write(`local-d1: copied ${String(tables.length)} tables from ${snapshotPath}\n`);
