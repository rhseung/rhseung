import { Temporal } from '../../../src/shared/lib/temporal';
import { checkRenders } from '../model/document';
import { samePost } from '../model/post';
import { pushWrites } from '../model/writes';
import { readPost, writePost } from '../store/database';
import { readWorkspace, writeWorkspace } from '../store/workspace';

export async function push(slug: string) {
  const { base, original, post } = readWorkspace(slug);
  if (samePost(original, post)) {
    return 'no changes';
  }
  await checkRenders(post.body);
  const now = Temporal.Now.instant().epochMilliseconds;
  writePost(base.target, pushWrites(slug, base.row, post, now));
  const row = readPost(base.target, slug);
  if (row.updated_at !== now) {
    throw new Error(`${slug} changed in ${base.target} since the pull, nothing was written`);
  }
  writeWorkspace(slug, { row, target: base.target });
  return `pushed ${slug} to ${base.target}`;
}
