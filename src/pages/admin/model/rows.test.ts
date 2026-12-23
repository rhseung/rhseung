import { expect, test } from 'vite-plus/test';
import { content } from './fixture';
import { groupRows } from './groups';
import { adminRows } from './rows';

test('drafts are listed and flagged', async () => {
  const rows = adminRows('posts', await content());
  expect(rows.map((row) => [row.slug, row.draft])).toEqual([
    ['draft', true],
    ['old', false],
  ]);
});

test('career rows are grouped by type and every group can add its own', async () => {
  const groups = groupRows('career', adminRows('career', await content()));
  expect(groups.map(({ id, rows, target }) => [id, rows.map((row) => row.slug), target])).toEqual([
    ['experience', [], { kind: 'career', type: 'experience' }],
    ['education', ['school'], { kind: 'career', type: 'education' }],
    ['awards', ['prize'], { kind: 'career', type: 'awards' }],
  ]);
});

test('an unpublished draft is grouped under the year it was last edited', async () => {
  const [draft] = adminRows('posts', await content());
  expect(draft).toMatchObject({ date: '', year: 2026 });
});
