import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { z } from 'zod/mini';
import type { EditablePost } from '../model/post';
import { editableOf, editablePost, postRow, postText } from '../model/post';
import { targets } from './database';

const baseFile = z.object({ row: postRow, target: z.enum(targets) });
export type Base = z.infer<typeof baseFile>;

export function workspace(slug: string) {
  const folder = join('.cloudflare/posts', slug);
  return {
    base: join(folder, 'base.json'),
    baseText: join(folder, 'base.txt'),
    folder,
    post: join(folder, 'post.json'),
    postText: join(folder, 'post.txt'),
  };
}

export function hasWorkspace(slug: string) {
  return existsSync(workspace(slug).base);
}

export function readWorkspace(slug: string) {
  if (!hasWorkspace(slug)) {
    throw new Error(`run "bun run post pull ${slug}" first`);
  }
  const paths = workspace(slug);
  const base = baseFile.parse(JSON.parse(readFileSync(paths.base, 'utf8')));
  return {
    base,
    original: editableOf(base.row),
    post: editablePost.parse(JSON.parse(readFileSync(paths.post, 'utf8'))),
  };
}

export function writeTexts(slug: string, original: EditablePost, post: EditablePost) {
  const paths = workspace(slug);
  writeFileSync(paths.baseText, postText(original));
  writeFileSync(paths.postText, postText(post));
}

export function writeWorkspace(slug: string, base: Base) {
  const paths = workspace(slug);
  const post = editableOf(base.row);
  mkdirSync(paths.folder, { recursive: true });
  writeFileSync(paths.base, JSON.stringify(base));
  writeFileSync(paths.post, `${JSON.stringify(post, null, 2)}\n`);
  writeTexts(slug, post, post);
}
