import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { databases } from '../cloudflare.config';
import { snapshotPath } from '../src/shared/db/local.server';
import { localDatabaseFile } from './local-d1-file';

const target = process.argv[2] ?? 'local';
if (target !== 'local' && target !== 'production' && target !== 'staging') {
  throw new Error('usage: bun build/seed-formatting.ts [local | staging | production]');
}

const retired = 'hello-world';
const slug = 'formatting';
const body = JSON.stringify(JSON.parse(readFileSync('build/seed/formatting.json', 'utf8')));
const now = String(Date.now());

const batch = [
  { params: [retired], sql: 'delete from posts where slug = ?' },
  { params: [retired], sql: 'delete from revisions where "table" = \'posts\' and slug = ?' },
  {
    params: [retired, retired],
    sql: "delete from relations where (from_table = 'posts' and from_slug = ?) or (to_table = 'posts' and to_slug = ?)",
  },
  {
    params: [
      body,
      now,
      slug,
      '이 블로그 글에 쓸 수 있는 서식을 한 장에 모았다.',
      JSON.stringify(['writing']),
      '서식 모음',
      now,
      now,
    ],
    sql: `insert into posts (body, published_at, slug, summary, tags, title, wip, created_at, updated_at)
      values (?, ?, ?, ?, ?, ?, 0, ?, ?)
      on conflict (slug) do update set body = excluded.body, updated_at = excluded.updated_at`,
  },
];

function writeLocal(file: string) {
  const client = new DatabaseSync(file);
  for (const { params, sql } of batch) {
    client.prepare(sql).run(...params);
  }
  client.close();
}

if (target === 'local') {
  writeLocal(snapshotPath);
  writeLocal(localDatabaseFile());
} else {
  const profile = process.env['CF_PROFILE'];
  execFileSync(
    'bunx',
    [
      'cf',
      'd1',
      'query',
      databases[target].id,
      '--batch',
      JSON.stringify(batch),
      ...(profile ? ['--profile', profile] : []),
    ],
    { stdio: 'inherit' },
  );
}
