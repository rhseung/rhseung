import { DatabaseSync } from 'node:sqlite';
import { snapshotPath } from '../../../src/shared/db/local.server';
import { checkRenders, normalized } from '../model/document';
import { readWorkspace } from '../store/workspace';

export async function preview(slug: string) {
  const { post } = readWorkspace(slug);
  await checkRenders(post.body);
  const client = new DatabaseSync(snapshotPath);
  const { changes } = client
    .prepare('update posts set body = ?, summary = ?, tags = ?, title = ? where slug = ?')
    .run(
      JSON.stringify(normalized(post.body)),
      post.summary,
      JSON.stringify(post.tags),
      post.title,
      slug,
    );
  client.close();
  if (Number(changes) === 0) {
    throw new Error(`no post "${slug}" in ${snapshotPath}, run "bun run db:snapshot"`);
  }
  return `wrote ${slug} to ${snapshotPath}, restart "bun run dev" to see it`;
}
