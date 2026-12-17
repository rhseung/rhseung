import { expect, test } from 'vite-plus/test';
import { mediaUrl } from '.';

test('stored keys live under /media while uploaded pictures keep their own address', () => {
  expect(mediaUrl('experience/gist/logo.svg')).toBe('/media/experience/gist/logo.svg');
  expect(mediaUrl('https://media.rhseung.me/images/ab.webp')).toBe(
    'https://media.rhseung.me/images/ab.webp',
  );
  expect(mediaUrl('/api/media/images/ab.webp')).toBe('/api/media/images/ab.webp');
});
