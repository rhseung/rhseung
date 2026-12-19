import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { drizzle } from 'drizzle-orm/node-sqlite';
import type { Database } from './database';

export const snapshotPath = '.cloudflare/content.sqlite';

export function applyMigrations(client: DatabaseSync, folder = 'drizzle') {
  for (const migration of readdirSync(folder).toSorted()) {
    client.exec(readFileSync(join(folder, migration, 'migration.sql'), 'utf8'));
  }
}

export function openSnapshot(path = snapshotPath): Database {
  return drizzle({ client: new DatabaseSync(path, { readOnly: true }) });
}

export function openMemory(): { client: DatabaseSync; db: Database } {
  const client = new DatabaseSync(':memory:');
  applyMigrations(client);
  return { client, db: drizzle({ client }) };
}
