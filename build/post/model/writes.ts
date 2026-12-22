import { revisionLimit } from '../../../src/shared/db/mutations';
import { normalized } from './document';
import type { EditablePost, PostRow } from './post';
import { editableOf } from './post';

export interface Statement {
  params: string[];
  sql: string;
}

const saved = `exists (select 1 from posts where slug = ? and updated_at = ?)`;

export function pushWrites(
  slug: string,
  base: PostRow,
  post: EditablePost,
  now: number,
): Statement[] {
  const at = String(now);
  const edited = JSON.stringify(normalized(post.body));
  const body = edited === JSON.stringify(normalized(editableOf(base).body)) ? base.body : edited;
  const latest = `select body from revisions where "table" = 'posts' and slug = ? order by id desc limit 1`;
  const keep = (value: string): Statement => ({
    params: [value, at, slug, slug, at, slug, value],
    sql: `insert into revisions (body, created_at, slug, "table")
      select ?, ?, ?, 'posts' where ${saved} and (${latest}) is not ?`,
  });
  return [
    {
      params: [
        body,
        post.summary,
        JSON.stringify(post.tags),
        post.title,
        at,
        slug,
        String(base.updated_at),
      ],
      sql: `update posts set body = ?, summary = ?, tags = ?, title = ?, updated_at = ?
        where slug = ? and updated_at = ?`,
    },
    keep(base.body),
    keep(body),
    {
      params: [slug, slug],
      sql: `delete from revisions where "table" = 'posts' and slug = ? and id not in (
        select id from revisions where "table" = 'posts' and slug = ?
        order by id desc limit ${String(revisionLimit)})`,
    },
  ];
}
