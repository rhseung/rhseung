import { spawnSync } from 'node:child_process';
import { checkRenders } from '../model/document';
import { samePost } from '../model/post';
import { readWorkspace, workspace, writeTexts } from '../store/workspace';

export async function diff(slug: string) {
  const { original, post } = readWorkspace(slug);
  await checkRenders(post.body);
  if (samePost(original, post)) {
    return 'no changes';
  }
  writeTexts(slug, original, post);
  const { baseText, postText } = workspace(slug);
  const { stdout } = spawnSync('git', ['diff', '--no-index', '--', baseText, postText], {
    encoding: 'utf8',
  });
  return stdout || 'only attributes that the text view leaves out changed, compare the JSON';
}
