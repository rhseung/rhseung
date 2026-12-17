import { beforeEach, expect, test } from 'vite-plus/test';
import { Temporal } from '../lib/temporal';
import type { Database } from './database';
import { openMemory } from './local.server';
import type { DocumentInput } from './mutations';
import { documentWrites } from './mutations';
import { getDocumentEntry } from './queries';
import { posts, revisions } from './schema';

let db: Database;

const body = { content: [{ type: 'paragraph' }], type: 'doc' };

function input(overrides: Partial<DocumentInput> = {}): DocumentInput {
  return { body, slug: 'hello', summary: '', tags: [], title: 'Hello', wip: true, ...overrides };
}

async function run(writes: ReturnType<typeof documentWrites>) {
  for (const write of writes) {
    await write;
  }
}

beforeEach(async () => {
  db = openMemory().db;
  await db.insert(posts).values({ slug: 'hello', title: 'Hello' });
});

test('saving a document updates the row and keeps a revision of its body', async () => {
  await run(documentWrites(db, 'posts', 'hello', input({ title: 'Hi' }), null));
  expect((await getDocumentEntry(db, 'posts', 'hello'))?.title).toBe('Hi');
  const saved = await db.select().from(revisions);
  expect(saved.map((row) => [row.table, row.slug, row.body])).toEqual([
    ['posts', 'hello', JSON.stringify(body)],
  ]);
});

test('renaming a document moves its revisions to the new slug', async () => {
  await run(documentWrites(db, 'posts', 'hello', input(), null));
  await run(documentWrites(db, 'posts', 'hello', input({ slug: 'hi' }), null));
  expect(await getDocumentEntry(db, 'posts', 'hello')).toBeUndefined();
  const saved = await db.select().from(revisions);
  expect(saved.map((row) => row.slug)).toEqual(['hi', 'hi']);
});

test('the publish time is written as given', async () => {
  const now = Temporal.Instant.from('2026-12-17T00:00:00Z');
  await run(documentWrites(db, 'posts', 'hello', input({ wip: false }), now));
  expect((await getDocumentEntry(db, 'posts', 'hello'))?.publishedAt?.equals(now)).toBe(true);
});
