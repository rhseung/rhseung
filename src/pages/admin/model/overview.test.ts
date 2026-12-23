import { expect, test } from 'vite-plus/test';
import { at, content } from './fixture';
import { adminOverview, changedSince } from './overview';

test('the overview counts every kind and shows the latest edits across content kinds', async () => {
  const overview = adminOverview(await content(), 3);
  expect(overview.counts).toMatchObject({ career: 2, posts: 2, projects: 0 });
  expect(overview.recent.map((row) => `${row.kind}/${row.slug}`)).toEqual([
    'posts/draft',
    'career/school',
    'career/prize',
  ]);
});

test('edits after the last build count as changes the site does not show yet', async () => {
  const loaded = await content();
  expect(changedSince(loaded, at(4))).toBe(2);
  expect(changedSince(loaded, at(9))).toBe(0);
});
