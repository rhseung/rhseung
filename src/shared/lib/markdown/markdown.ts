import type { Root } from 'hast';
import rehypeSlug from 'rehype-slug';
import remarkDirective from 'remark-directive';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import { unified } from 'unified';
import { rehypeCodeBlocks } from './code';
import { remarkSiteDirectives } from './directives';
import { rehypeMath } from './math';
import { rehypeTablesAndTasks, remarkParagraphItems } from './structure';

const processor = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkMath)
  .use(remarkDirective)
  .use(remarkSiteDirectives)
  .use(remarkParagraphItems)
  .use(remarkRehype, {
    footnoteBackLabel: (index) => `본문 ${index + 1}번 자리로`,
    footnoteLabel: '각주',
    footnoteLabelProperties: { className: [] },
  })
  .use(rehypeSlug)
  .use(rehypeMath)
  .use(rehypeTablesAndTasks)
  .use(rehypeCodeBlocks);

export async function markdownToTree(source: string): Promise<Root> {
  return processor.run(processor.parse(source));
}
