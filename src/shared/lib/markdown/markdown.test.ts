import { expect, test } from 'vite-plus/test';
import { markdownToTree } from '.';

test('headings get stable ids for anchors', async () => {
  const tree = await markdownToTree('## 왜 만들었나\n\n본문');
  expect(tree.children[0]).toMatchObject({ properties: { id: '왜-만들었나' }, tagName: 'h2' });
});

test('raw html stays text, never markup', async () => {
  const tree = await markdownToTree('<script>alert(1)</script>');
  expect(JSON.stringify(tree)).not.toContain('"tagName":"script"');
});
