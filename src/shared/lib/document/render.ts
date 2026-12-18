import type { JSONContent } from '@tiptap/core';
import type { Root } from 'hast';
import { toString } from 'hast-util-to-string';
import rehypeSlug from 'rehype-slug';
import { unified } from 'unified';
import { rehypeCodeBlocks } from '../markdown/code';
import { rehypeMath } from '../markdown/math';
import { rehypeTablesAndTasks } from '../markdown/structure';
import { footnoteNotes } from './footnotes';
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

export async function footnoteTree(definition: JSONContent): Promise<Root | undefined> {
  const label: unknown = definition.attrs?.['label'];
  const tree = await documentToTree({
    content: [
      { content: [{ attrs: { label }, type: 'footnoteReference' }], type: 'paragraph' },
      definition,
    ],
    type: 'doc',
  });
  const [note] = footnoteNotes(tree).values();
  return note && toString(note).trim() ? note : undefined;
}
