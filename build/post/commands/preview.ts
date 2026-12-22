import { existsSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { snapshotPath } from '../../../src/shared/db/local.server';
import { checkRenders, normalized } from '../model/document';
import type { EditablePost } from '../model/post';
import { readWorkspace } from '../store/workspace';

function updateSnapshot(slug: string, { body, summary, tags, title }: EditablePost) {
  if (!existsSync(snapshotPath)) {
    return false;
  }
  const client = new DatabaseSync(snapshotPath);
  try {
    const { changes } = client
      .prepare('update posts set body = ?, summary = ?, tags = ?, title = ? where slug = ?')
      .run(JSON.stringify(normalized(body)), summary, JSON.stringify(tags), title, slug);
    return Number(changes) > 0;
  } finally {
    client.close();
  }
}

export async function preview(slug: string) {
  const { post } = readWorkspace(slug);
  await checkRenders(post.body);
  if (!updateSnapshot(slug, post)) {
    throw new Error(`no post "${slug}" in ${snapshotPath}, run "bun run db:snapshot"`);
  }
  return `wrote ${slug} to ${snapshotPath}, restart "bun run dev" to see it`;
}
