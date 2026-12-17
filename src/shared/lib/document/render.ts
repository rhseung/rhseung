import type { JSONContent } from '@tiptap/core';
import type { Root } from 'hast';
import rehypeSlug from 'rehype-slug';
import { unified } from 'unified';
import { rehypeCodeBlocks } from '../markdown/code';
import { rehypeMath } from '../markdown/math';
import { rehypeTablesAndTasks } from '../markdown/structure';
import type { NoteTitles } from './to-hast';
import { documentToHast } from './to-hast';

const processor = unified()
  .use(rehypeSlug)
  .use(rehypeMath)
  .use(rehypeTablesAndTasks)
  .use(rehypeCodeBlocks);

export async function documentToTree(
  document: JSONContent,
  { notes }: { notes?: NoteTitles } = {},
): Promise<Root> {
  const tree = documentToHast(document, notes);
  await processor.run(tree);
  return tree;
}
