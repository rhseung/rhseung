import { expect, test } from 'vite-plus/test';
import { isMediaType, mediaKey } from './media';

test('media keys come from the content hash so the same picture keeps one address', () => {
  const digest = new Uint8Array(32).fill(171).buffer;
  expect(mediaKey(digest, 'image/webp')).toBe('images/abababababababababababab.webp');
  expect(mediaKey(digest, 'image/jpeg')).toBe('images/abababababababababababab.jpg');
});

test('only image types are accepted', () => {
  expect(isMediaType('image/png')).toBe(true);
  expect(isMediaType('text/html')).toBe(false);
  expect(isMediaType('toString')).toBe(false);
});
