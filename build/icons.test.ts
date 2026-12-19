import { expect, test } from 'vite-plus/test';
import { resolveIcon } from './icons';

test('an icon name stored in the database resolves to its SVG body and view box', async () => {
  const icon = await resolveIcon('simple-icons:github');
  expect(icon.viewBox).toBe('0 0 24 24');
  expect(icon.body).toContain('<path');
});

test('an unknown icon name fails the build instead of rendering nothing', async () => {
  await expect(resolveIcon('simple-icons:no-such-icon')).rejects.toThrow('unknown icon');
  await expect(resolveIcon('not an icon')).rejects.toThrow('unknown icon');
});
