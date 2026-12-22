import type { DatabaseSync } from 'node:sqlite';
import { beforeEach, expect, test } from 'vite-plus/test';
import { openMemory } from '../../../src/shared/db/local.server';
import { normalized } from './document';
import type { EditablePost, PostRow } from './post';
import { pushWrites } from './writes';

let client: DatabaseSync;

function bodyWith(text: string) {
  return { content: [{ content: [{ text, type: 'text' }], type: 'paragraph' }], type: 'doc' };
}

const base: PostRow = {
  body: JSON.stringify(bodyWith('before')),
  summary: '',
  tags: '[]',
  title: 'Hello',
  updated_at: 1000,
};
const post: EditablePost = { body: bodyWith('after'), summary: 's', tags: ['a'], title: 'Hi' };

function push(from: PostRow, next: EditablePost, now: number) {
  for (const { params, sql } of pushWrites('hello', from, next, now)) {
    client.prepare(sql).run(...params);
  }
}

function saved() {
  return client.prepare('select title, summary, tags, body, updated_at from posts').get();
}

function revisions() {
  return client
    .prepare('select body from revisions order by id')
    .all()
    .map((row) => row['body']);
}

beforeEach(() => {
  ({ client } = openMemory());
  client
    .prepare(
      `insert into posts (body, slug, title, created_at, updated_at) values (?, 'hello', 'Hello', 1000, 1000)`,
    )
    .run(base.body);
});

test('a push saves the post and keeps the body from before and after', () => {
  push(base, post, 2000);
  const body = JSON.stringify(normalized(bodyWith('after')));
  expect(saved()).toEqual({ body, summary: 's', tags: '["a"]', title: 'Hi', updated_at: 2000 });
  expect(revisions()).toEqual([base.body, body]);
});

test('a push that leaves the body alone keeps one revision', () => {
  push(base, { ...post, body: bodyWith('before') }, 2000);
  expect(revisions()).toEqual([base.body]);
});

test('a post saved elsewhere since the pull is left alone', () => {
  client.exec(`update posts set title = 'Elsewhere', updated_at = 1500`);
  push(base, post, 2000);
  expect(saved()).toMatchObject({ title: 'Elsewhere', updated_at: 1500 });
  expect(revisions()).toEqual([]);
});
