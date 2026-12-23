import { beforeEach, expect, test } from 'vite-plus/test';
import { Temporal } from '../lib/temporal';
import type { Database } from './database';
import { openMemory } from './local.server';
import type { DocumentInput } from './mutations';
import {
  categoryWrites,
  documentWrites,
  freeSlug,
  linkKindWrites,
  movedWrites,
  removeWrites,
  revisionLimit,
} from './mutations';
import { getDocumentEntry, getLatestRevision } from './queries';
import {
  linkKinds,
  posts,
  projectCategories,
  projects,
  redirects,
  relations,
  revisions,
} from './schema';

let db: Database;

const start = Temporal.Instant.from('2026-12-17T00:00:00Z');

function bodyWith(text: string) {
  return { content: [{ content: [{ text, type: 'text' }], type: 'paragraph' }], type: 'doc' };
}

function input(overrides: Partial<DocumentInput> = {}): DocumentInput {
  return {
    body: bodyWith('first'),
    slug: 'hello',
    summary: '',
    tags: [],
    title: 'Hello',
    wip: true,
    ...overrides,
  };
}

async function save(next: DocumentInput, original = 'hello', minutes = 0) {
  const latest = await getLatestRevision(db, 'posts', original);
  const now = start.add({ minutes });
  for (const write of documentWrites(db, 'posts', original, next, null, latest, now)) {
    await write;
  }
}

async function revisionBodies() {
  return (await db.select().from(revisions)).map((row) => [row.slug, row.body]);
}

beforeEach(async () => {
  db = openMemory().db;
  await db.insert(posts).values({ slug: 'hello', title: 'Hello' });
});

test('saving updates the row and keeps a revision of the body', async () => {
  await save(input({ title: 'Hi' }));
  expect((await getDocumentEntry(db, 'posts', 'hello'))?.title).toBe('Hi');
  expect(await revisionBodies()).toEqual([['hello', JSON.stringify(bodyWith('first'))]]);
});

test('saves that leave the body alone add no revision', async () => {
  await save(input());
  await save(input({ title: 'Renamed' }), 'hello', 30);
  expect(await revisionBodies()).toHaveLength(1);
});

test('edits within ten minutes fold into the latest revision', async () => {
  await save(input());
  await save(input({ body: bodyWith('second') }), 'hello', 5);
  expect(await revisionBodies()).toEqual([['hello', JSON.stringify(bodyWith('second'))]]);
});

test('edits after ten minutes start a new revision', async () => {
  await save(input());
  await save(input({ body: bodyWith('second') }), 'hello', 11);
  expect(await revisionBodies()).toHaveLength(2);
});

test('renaming moves the revisions to the new slug', async () => {
  await save(input());
  await save(input({ slug: 'hi' }));
  expect(await getDocumentEntry(db, 'posts', 'hello')).toBeUndefined();
  expect((await revisionBodies()).map(([slug]) => slug)).toEqual(['hi']);
});

test('new entries take the first free untitled slug', () => {
  expect(freeSlug([])).toBe('untitled');
  expect(freeSlug(['untitled', 'untitled-2'])).toBe('untitled-3');
});

test('removing an entry also drops its revisions and links', async () => {
  await save(input({ body: bodyWith('kept') }));
  await db.insert(relations).values([
    { fromSlug: 'hello', fromTable: 'posts', toSlug: 'graph', toTable: 'notes' },
    { fromSlug: 'graph', fromTable: 'notes', toSlug: 'hello', toTable: 'posts' },
    { fromSlug: 'graph', fromTable: 'notes', toSlug: 'other', toTable: 'notes' },
  ]);
  for (const write of removeWrites(db, 'posts', 'hello')) {
    await write;
  }
  expect(await db.select().from(posts)).toEqual([]);
  expect(await revisionBodies()).toEqual([]);
  expect((await db.select().from(relations)).map((row) => row.toSlug)).toEqual(['other']);
});

test('renaming an entry carries its links to the new slug', async () => {
  await db.insert(relations).values([
    { fromSlug: 'hello', fromTable: 'posts', toSlug: 'graph', toTable: 'notes' },
    { fromSlug: 'pingpong', fromTable: 'projects', toSlug: 'hello', toTable: 'posts' },
    { fromSlug: 'hello', fromTable: 'notes', toSlug: 'other', toTable: 'notes' },
  ]);
  await save(input({ slug: 'renamed' }));
  expect(
    (await db.select().from(relations)).map((row) => `${row.fromSlug}>${row.toSlug}`).toSorted(),
  ).toEqual(['hello>other', 'pingpong>renamed', 'renamed>graph']);
});

async function move(from: string, to: string) {
  for (const write of movedWrites(db, 'posts', from, to)) {
    await write;
  }
}

async function redirectPairs() {
  return (await db.select().from(redirects)).map((row) => `${row.from}>${row.to}`).toSorted();
}

test('renaming twice sends both old addresses straight to the newest one', async () => {
  await move('hello', 'hi');
  await move('hi', 'hey');
  expect(await redirectPairs()).toEqual(['hello>hey', 'hi>hey']);
});

test('taking an old address back drops its redirect so the live page wins', async () => {
  await move('hello', 'hi');
  await move('hi', 'hello');
  expect(await redirectPairs()).toEqual(['hi>hello']);
});

test('removing an entry drops the redirects that pointed at it', async () => {
  await move('old', 'hello');
  for (const write of removeWrites(db, 'posts', 'hello')) {
    await write;
  }
  expect(await redirectPairs()).toEqual([]);
});

test('each entry keeps only its latest revisions', async () => {
  for (let index = 0; index <= revisionLimit + 4; index += 1) {
    await save(input({ body: bodyWith(String(index)) }), 'hello', index * 11);
  }
  const bodies = (await revisionBodies()).map(([, body]) => body);
  expect(bodies).toHaveLength(revisionLimit);
  expect(bodies.at(-1)).toBe(JSON.stringify(bodyWith(String(revisionLimit + 4))));
  expect(bodies[0]).toBe(JSON.stringify(bodyWith('5')));
});

const label = { en: 'x', ko: 'x' };
const month = { month: 1, year: 2026 };

function taxonomyItem(slug: string) {
  return { hue: 'teal' as const, icon: 'keyline-icons:box', label, slug };
}

test('removing a category moves its projects to the chosen one', async () => {
  await db.insert(projectCategories).values([taxonomyItem('old'), taxonomyItem('kept')]);
  await db.insert(projects).values({
    category: 'old',
    progress: 'done',
    slug: 'p',
    start: month,
    summary: label,
    title: label,
  });
  for (const write of categoryWrites(db, [taxonomyItem('kept')], ['old'], { old: 'kept' })) {
    await write;
  }
  const slugs = (await db.select().from(projectCategories)).map(({ slug }) => slug);
  expect(slugs).not.toContain('old');
  expect((await db.select().from(projects)).map(({ category }) => category)).toEqual(['kept']);
});

test('removing a link kind rewrites only the links that used it', async () => {
  await db.insert(linkKinds).values(taxonomyItem('old'));
  await db.insert(projects).values({
    category: 'lab',
    links: [
      { kind: 'old', url: '/a' },
      { kind: 'repo', url: '/b' },
    ],
    progress: 'done',
    slug: 'p',
    start: month,
    summary: label,
    title: label,
  });
  const linked = { positions: [], projects: await db.select().from(projects), research: [] };
  for (const write of linkKindWrites(
    db,
    [taxonomyItem('kept')],
    ['old'],
    { old: 'kept' },
    linked,
  )) {
    await write;
  }
  expect((await db.select().from(projects))[0]?.links).toEqual([
    { kind: 'kept', url: '/a' },
    { kind: 'repo', url: '/b' },
  ]);
});
