import { samePost } from '../model/post';
import type { Target } from '../store/database';
import { readPost } from '../store/database';
import { hasWorkspace, readWorkspace, workspace, writeWorkspace } from '../store/workspace';

function hasEdits(slug: string) {
  if (!hasWorkspace(slug)) {
    return false;
  }
  const { original, post } = readWorkspace(slug);
  return !samePost(original, post);
}

export function pull(slug: string, target: Target, force: boolean) {
  if (!force && hasEdits(slug)) {
    throw new Error(`${workspace(slug).post} has unpushed edits, pass --force to discard them`);
  }
  writeWorkspace(slug, { row: readPost(target, slug), target });
  const { post, postText } = workspace(slug);
  return `pulled ${slug} from ${target}\n  edit ${post}\n  read ${postText}`;
}
