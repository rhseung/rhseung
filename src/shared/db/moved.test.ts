import { expect, test } from 'vite-plus/test';
import { movedSlug } from './moved';

const redirects = [
  { from: 'old', table: 'posts' as const, to: 'new' },
  { from: 'old', table: 'notes' as const, to: 'other' },
];

test('an old address finds the new slug only within its own kind', () => {
  expect(movedSlug(redirects, 'posts', 'old')).toBe('new');
  expect(movedSlug(redirects, 'notes', 'old')).toBe('other');
  expect(movedSlug(redirects, 'projects', 'old')).toBeUndefined();
});
